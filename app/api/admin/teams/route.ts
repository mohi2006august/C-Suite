import { adminDb } from "@/lib/firebase-admin";
import { jsonError, requireAdmin, serializeTimestamp } from "@/lib/security";
import type { ParticipantRecord, TeamRecord } from "@/lib/types";

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const filter = (url.searchParams.get("filter") ?? "").trim();

    const store = adminDb();
    const [teamSnap, partSnap] = await Promise.all([
      store.collection("teams").get(),
      store.collection("participants").get(),
    ]);

    const participantsByTeam = new Map<string, ParticipantRecord[]>();
    partSnap.docs.forEach((d) => {
      const p = d.data() as ParticipantRecord;
      const arr = participantsByTeam.get(p.teamId) ?? [];
      arr.push(p);
      participantsByTeam.set(p.teamId, arr);
    });

    const teams = teamSnap.docs
      .map((d) => {
        const t = d.data() as TeamRecord;
        const members = (participantsByTeam.get(t.teamCode) ?? []).map((m) => ({
          participantId: m.participantId,
          registrationId: m.registrationId,
          fullName: m.fullName,
          rollNumber: m.rollNumber,
          branch: m.branch,
          collegeName: m.collegeName,
          isTeamLeader: m.isTeamLeader,
          registrationStatus: m.registrationStatus,
        }));

        const approvedCount = members.filter((m) => m.registrationStatus === "Approved").length;
        const hasUnverifiedPayments = members.some((m) => m.registrationStatus !== "Approved");
        const isConfirmed = t.memberCount === 4 && approvedCount === 4;

        return {
          teamId: t.teamId,
          teamName: t.teamName,
          teamCode: t.teamCode,
          leaderId: t.leaderId,
          memberCount: t.memberCount,
          maximumMembers: t.maximumMembers,
          teamStatus: isConfirmed ? "Confirmed" : t.teamStatus,
          approvedCount,
          hasUnverifiedPayments,
          members,
          createdAt: serializeTimestamp(t.createdAt),
        };
      })
      .filter((t) => {
        if (filter === "incomplete" && t.memberCount >= 4) return false;
        if (filter === "unverified" && !t.hasUnverifiedPayments) return false;
        if (filter === "confirmed" && t.teamStatus !== "Confirmed") return false;
        if (q) {
          const hay = `${t.teamName} ${t.teamCode}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));

    return Response.json({ teams });
  } catch (err) {
    return jsonError(err);
  }
}
