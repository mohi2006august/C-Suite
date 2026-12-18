import { adminDb } from "@/lib/firebase-admin";
import { enforceRateLimit, getClientIp, jsonError } from "@/lib/security";
import type { TeamRecord } from "@/lib/types";
import { teamCodeSchema } from "@/lib/validation";

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const { code } = await context.params;
    const parsed = teamCodeSchema.safeParse(code);
    if (!parsed.success) {
      return Response.json(
        { valid: false, error: "Team code must be 8 hexadecimal characters." },
        { status: 400 },
      );
    }

    const store = adminDb();
    await enforceRateLimit(store, "team_validate", getClientIp(req), 40, 10 * 60 * 1000);

    const teamSnap = await store.doc(`teams/${parsed.data}`).get();
    if (!teamSnap.exists) {
      return Response.json(
        { valid: false, error: "No team found with this code." },
        { status: 404 },
      );
    }

    const team = teamSnap.data() as TeamRecord;
    const memberCount = Number(team.memberCount ?? 0);
    const availableSlots = Math.max(0, 4 - memberCount);

    // Never expose member names, emails, or roll numbers here
    return Response.json({
      valid: true,
      teamCode: team.teamCode,
      teamName: team.teamName,
      memberCount,
      maximumMembers: 4,
      availableSlots,
      canJoin: availableSlots > 0,
    });
  } catch (err) {
    return jsonError(err);
  }
}
