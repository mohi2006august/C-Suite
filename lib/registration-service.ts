import type { Firestore } from "firebase-admin/firestore";
import { FieldValue } from "@/lib/firebase-admin";
import { getEventConfig } from "@/lib/event-config";
import {
  generateTeamCode,
  generateTrackingToken,
  HttpError,
  sha256,
} from "@/lib/security";
import { normalizeRollKey, registrationSchema } from "@/lib/validation";
import type { PaymentRecord, ParticipantRecord, TeamRecord } from "@/lib/types";

export interface RegistrationResult {
  participantId: string;
  registrationId: string;
  teamCode: string;
  teamName: string;
  isTeamLeader: boolean;
  registrationStatus: "Pending Payment";
  amount: number;
  token: string;
}

export async function registerParticipantInFirestore(
  store: Firestore,
  rawPayload: unknown,
): Promise<RegistrationResult> {
  const parsed = registrationSchema.safeParse(rawPayload);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new HttpError(400, issue?.message || `Check field: ${String(issue?.path[0] ?? "input")}`);
  }

  const config = await getEventConfig();
  if (!config.registrationEnabled) {
    throw new HttpError(403, "Registration is currently closed by the organisers.");
  }

  const d = parsed.data;
  const now = FieldValue.serverTimestamp();
  const teamCode =
    d.mode === "create" ? generateTeamCode() : d.team.trim().toUpperCase();

  if (d.mode === "join" && !/^[A-F0-9]{8}$/.test(teamCode)) {
    throw new HttpError(400, "Team code must be 8 hexadecimal characters.");
  }

  const emailKey = store.doc(`uniqueKeys/${sha256(`email:${d.email}`)}`);
  const phoneKey = store.doc(`uniqueKeys/${sha256(`phone:${d.phoneNumber}`)}`);
  const rollKey = store.doc(
    `uniqueKeys/${sha256(`roll:${normalizeRollKey(d.collegeName, d.rollNumber)}`)}`,
  );

  const token = generateTrackingToken();
  const trackingTokenHash = sha256(token);

  const personRef = store.collection("participants").doc();
  const teamRef = store.doc(`teams/${teamCode}`);
  const counterRef = store.doc("counters/registration");

  const txResult = await store.runTransaction(async (tx) => {
    const [teamSnap, counterSnap, emailSnap, phoneSnap, rollSnap] = await tx.getAll(
      teamRef,
      counterRef,
      emailKey,
      phoneKey,
      rollKey,
    );

    if (emailSnap.exists) {
      throw new HttpError(409, "This email address is already registered.");
    }
    if (phoneSnap.exists) {
      throw new HttpError(409, "This phone number is already registered.");
    }
    if (rollSnap.exists) {
      throw new HttpError(
        409,
        "This roll number is already registered for the selected college.",
      );
    }

    let resolvedTeamName = d.team.trim();
    if (d.mode === "create") {
      if (teamSnap.exists) {
        throw new HttpError(409, "Generated team code collided. Please submit again.");
      }
      const newTeam: TeamRecord = {
        teamId: teamCode,
        teamName: resolvedTeamName,
        teamCode,
        leaderId: personRef.id,
        memberIds: [personRef.id],
        memberCount: 1,
        maximumMembers: 4,
        teamStatus: "Incomplete",
        createdAt: now,
      };
      tx.create(teamRef, newTeam);
    } else {
      if (!teamSnap.exists) {
        throw new HttpError(404, "Team code not found. Check the 8-character code and retry.");
      }
      const teamData = teamSnap.data() as Partial<TeamRecord>;
      const currentCount = Number(teamData.memberCount ?? 0);
      if (currentCount >= 4) {
        throw new HttpError(409, "This team already has all 4 members.");
      }
      resolvedTeamName = teamData.teamName ?? teamCode;
      const nextCount = currentCount + 1;
      tx.update(teamRef, {
        memberIds: FieldValue.arrayUnion(personRef.id),
        memberCount: nextCount,
        teamStatus: nextCount >= 4 ? "Complete" : "Incomplete",
      });
    }

    const nextSeq = Number(counterSnap.data()?.value ?? 0) + 1;
    const registrationId = `CSUITE-2027-${String(nextSeq).padStart(4, "0")}`;

    tx.set(counterRef, { value: nextSeq });
    tx.create(emailKey, { participantId: personRef.id, registrationId });
    tx.create(phoneKey, { participantId: personRef.id, registrationId });
    tx.create(rollKey, { participantId: personRef.id, registrationId });

    const participantDoc: ParticipantRecord = {
      participantId: personRef.id,
      registrationId,
      fullName: d.fullName,
      rollNumber: d.rollNumber,
      branch: d.branch,
      collegeName: d.collegeName,
      phoneNumber: d.phoneNumber,
      email: d.email,
      teamId: teamCode,
      isTeamLeader: d.mode === "create",
      registrationStatus: "Pending Payment",
      trackingTokenHash,
      createdAt: now,
      updatedAt: now,
    };

    const paymentRef = store.doc(`payments/${registrationId}`);
    const paymentDoc: PaymentRecord = {
      paymentId: registrationId,
      participantId: personRef.id,
      registrationId,
      amount: config.registrationFee,
      transactionReference: "",
      screenshotStoragePath: "",
      paymentStatus: "Pending Payment",
      submittedAt: null,
      verifiedBy: null,
      verifiedAt: null,
      rejectionReason: null,
    };

    tx.create(personRef, participantDoc);
    tx.create(paymentRef, paymentDoc);
    tx.create(store.doc(`trackingTokens/${trackingTokenHash}`), {
      participantId: personRef.id,
      registrationId,
    });

    return {
      registrationId,
      teamName: resolvedTeamName,
    };
  });

  return {
    participantId: personRef.id,
    registrationId: txResult.registrationId,
    teamCode,
    teamName: txResult.teamName,
    isTeamLeader: d.mode === "create",
    registrationStatus: "Pending Payment",
    amount: config.registrationFee,
    token,
  };
}
