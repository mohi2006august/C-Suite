import { adminDb, FieldValue } from "@/lib/firebase-admin";
import { verifyAndLoadParticipantStatus } from "@/lib/participant-lookup";
import {
  enforceRateLimit,
  generateTeamCode,
  getClientIp,
  HttpError,
  jsonError,
} from "@/lib/security";
import type { TeamRecord } from "@/lib/types";
import { teamCreateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = teamCreateSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Invalid team creation payload." },
        { status: 400 },
      );
    }

    const store = adminDb();
    await enforceRateLimit(store, "team_create", getClientIp(req), 25, 10 * 60 * 1000);

    const { participantRef, participant } = await verifyAndLoadParticipantStatus(
      parsed.data.registrationId,
      parsed.data.token,
    );

    if (participant.teamId) {
      throw new HttpError(409, "Participant is already assigned to a team.");
    }

    const code = generateTeamCode();
    const teamRef = store.doc(`teams/${code}`);

    await store.runTransaction(async (tx) => {
      const [pSnap, tSnap] = await tx.getAll(participantRef, teamRef);
      if (!pSnap.exists) throw new HttpError(404, "Participant not found.");
      if ((pSnap.data() as { teamId?: string })?.teamId) {
        throw new HttpError(409, "Participant is already assigned to a team.");
      }
      if (tSnap.exists) throw new HttpError(409, "Generated team code collided. Retry.");

      const teamDoc: TeamRecord = {
        teamId: code,
        teamName: parsed.data.teamName,
        teamCode: code,
        leaderId: participant.participantId,
        memberIds: [participant.participantId],
        memberCount: 1,
        maximumMembers: 4,
        teamStatus: "Incomplete",
        createdAt: FieldValue.serverTimestamp(),
      };
      tx.create(teamRef, teamDoc);
      tx.update(participantRef, {
        teamId: code,
        isTeamLeader: true,
        updatedAt: FieldValue.serverTimestamp(),
      });
    });

    return Response.json(
      { teamCode: code, teamName: parsed.data.teamName, memberCount: 1, maximumMembers: 4 },
      { status: 201 },
    );
  } catch (err) {
    return jsonError(err);
  }
}
