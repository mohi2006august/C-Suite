import { adminDb, FieldValue } from "@/lib/firebase-admin";
import { verifyAndLoadParticipantStatus } from "@/lib/participant-lookup";
import { enforceRateLimit, getClientIp, HttpError, jsonError } from "@/lib/security";
import type { TeamRecord } from "@/lib/types";
import { teamJoinSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = teamJoinSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Invalid team join payload." },
        { status: 400 },
      );
    }

    const store = adminDb();
    await enforceRateLimit(store, "team_join", getClientIp(req), 25, 10 * 60 * 1000);

    const { participantRef, participant } = await verifyAndLoadParticipantStatus(
      parsed.data.registrationId,
      parsed.data.token,
    );

    if (participant.teamId) {
      throw new HttpError(409, "Participant already belongs to a team.");
    }

    const teamRef = store.doc(`teams/${parsed.data.teamCode}`);
    const joined = await store.runTransaction(async (tx) => {
      const [pSnap, tSnap] = await tx.getAll(participantRef, teamRef);
      if (!pSnap.exists) throw new HttpError(404, "Participant not found.");
      if ((pSnap.data() as { teamId?: string })?.teamId) {
        throw new HttpError(409, "Participant already belongs to a team.");
      }
      if (!tSnap.exists) throw new HttpError(404, "Team code not found.");

      const team = tSnap.data() as TeamRecord;
      const count = Number(team.memberCount ?? 0);
      if (count >= 4) {
        throw new HttpError(409, "This team is already full.");
      }
      const nextCount = count + 1;
      tx.update(teamRef, {
        memberIds: FieldValue.arrayUnion(participant.participantId),
        memberCount: nextCount,
        teamStatus: nextCount >= 4 ? "Complete" : "Incomplete",
      });
      tx.update(participantRef, {
        teamId: team.teamCode,
        isTeamLeader: false,
        updatedAt: FieldValue.serverTimestamp(),
      });

      return {
        teamCode: team.teamCode,
        teamName: team.teamName,
        memberCount: nextCount,
        availableSlots: Math.max(0, 4 - nextCount),
      };
    });

    return Response.json(joined);
  } catch (err) {
    return jsonError(err);
  }
}
