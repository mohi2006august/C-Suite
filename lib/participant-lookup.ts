import { adminDb } from "@/lib/firebase-admin";
import { HttpError, safeHashMatch, serializeTimestamp } from "@/lib/security";
import type { ParticipantRecord, PaymentRecord, TeamRecord } from "@/lib/types";

export interface SafeParticipantStatusView {
  participantId: string;
  registrationId: string;
  fullName: string;
  rollNumber: string;
  branch: string;
  collegeName: string;
  phoneNumber: string;
  email: string;
  teamCode: string;
  teamName: string;
  isTeamLeader: boolean;
  registrationStatus: string;
  paymentStatus: string;
  amount: number;
  transactionReference: string;
  submittedAt: string | null;
  verifiedAt: string | null;
  rejectionReason: string | null;
  canResubmit: boolean;
  hasScreenshot: boolean;
}

export async function verifyAndLoadParticipantStatus(
  registrationIdRaw: string,
  token: string,
): Promise<{
  participantRef: FirebaseFirestore.DocumentReference;
  paymentRef: FirebaseFirestore.DocumentReference;
  participant: ParticipantRecord;
  payment: PaymentRecord;
  view: SafeParticipantStatusView;
}> {
  const registrationId = registrationIdRaw.trim().toUpperCase();
  if (!/^CSUITE-2027-\d{4,}$/.test(registrationId) || !token || token.length < 32) {
    throw new HttpError(401, "Valid registration ID and private tracking token are required.");
  }

  const store = adminDb();
  const qSnap = await store
    .collection("participants")
    .where("registrationId", "==", registrationId)
    .limit(1)
    .get();

  if (qSnap.empty) {
    throw new HttpError(404, "Registration not found.");
  }

  const participantDoc = qSnap.docs[0];
  const participant = participantDoc.data() as ParticipantRecord;

  if (!safeHashMatch(participant.trackingTokenHash, token)) {
    throw new HttpError(403, "Invalid tracking token for this registration.");
  }

  const paymentRef = store.doc(`payments/${registrationId}`);
  const teamRef = store.doc(`teams/${participant.teamId}`);
  const [paymentSnap, teamSnap] = await Promise.all([paymentRef.get(), teamRef.get()]);

  const payment = (paymentSnap.data() as PaymentRecord | undefined) ?? {
    paymentId: registrationId,
    participantId: participant.participantId,
    registrationId,
    amount: 299,
    transactionReference: "",
    screenshotStoragePath: "",
    paymentStatus: participant.registrationStatus,
    submittedAt: null,
    verifiedBy: null,
    verifiedAt: null,
    rejectionReason: null,
  };

  const team = teamSnap.exists ? (teamSnap.data() as TeamRecord) : null;

  return {
    participantRef: participantDoc.ref,
    paymentRef,
    participant,
    payment,
    view: {
      participantId: participant.participantId,
      registrationId: participant.registrationId,
      fullName: participant.fullName,
      rollNumber: participant.rollNumber,
      branch: participant.branch,
      collegeName: participant.collegeName,
      phoneNumber: participant.phoneNumber,
      email: participant.email,
      teamCode: participant.teamId,
      teamName: team?.teamName ?? participant.teamId,
      isTeamLeader: participant.isTeamLeader,
      registrationStatus: participant.registrationStatus,
      paymentStatus: payment.paymentStatus,
      amount: payment.amount,
      transactionReference: payment.transactionReference || "",
      submittedAt: serializeTimestamp(payment.submittedAt),
      verifiedAt: serializeTimestamp(payment.verifiedAt),
      rejectionReason: payment.rejectionReason ?? null,
      canResubmit:
        payment.paymentStatus === "Pending Payment" ||
        payment.paymentStatus === "Resubmission Required",
      hasScreenshot: Boolean(payment.screenshotStoragePath),
    },
  };
}
