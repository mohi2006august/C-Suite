import { adminDb } from "@/lib/firebase-admin";
import { jsonError, requireAdmin, serializeTimestamp } from "@/lib/security";
import type { ParticipantRecord, PaymentRecord, TeamRecord } from "@/lib/types";

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const statusFilter = (url.searchParams.get("status") ?? "").trim();
    const branchFilter = (url.searchParams.get("branch") ?? "").trim().toLowerCase();
    const teamFilter = (url.searchParams.get("team") ?? "").trim().toUpperCase();

    const store = adminDb();
    const [partSnap, teamSnap, paySnap] = await Promise.all([
      store.collection("participants").get(),
      store.collection("teams").get(),
      store.collection("payments").get(),
    ]);

    const teamMap = new Map<string, TeamRecord>();
    teamSnap.docs.forEach((d) => {
      const t = d.data() as TeamRecord;
      teamMap.set(t.teamCode, t);
    });

    const payMap = new Map<string, PaymentRecord>();
    paySnap.docs.forEach((d) => {
      const p = d.data() as PaymentRecord;
      payMap.set(p.registrationId, p);
    });

    const list = partSnap.docs
      .map((d) => {
        const p = d.data() as ParticipantRecord;
        const team = teamMap.get(p.teamId);
        const payment = payMap.get(p.registrationId);
        // Never include trackingTokenHash
        return {
          participantId: p.participantId,
          registrationId: p.registrationId,
          fullName: p.fullName,
          rollNumber: p.rollNumber,
          branch: p.branch,
          collegeName: p.collegeName,
          phoneNumber: p.phoneNumber,
          email: p.email,
          teamId: p.teamId,
          teamName: team?.teamName ?? p.teamId,
          isTeamLeader: p.isTeamLeader,
          registrationStatus: p.registrationStatus,
          paymentStatus: payment?.paymentStatus ?? p.registrationStatus,
          transactionReference: payment?.transactionReference ?? "",
          amount: payment?.amount ?? 299,
          createdAt: serializeTimestamp(p.createdAt),
        };
      })
      .filter((item) => {
        if (statusFilter && statusFilter !== "All" && item.registrationStatus !== statusFilter) {
          return false;
        }
        if (branchFilter && item.branch.toLowerCase() !== branchFilter) {
          return false;
        }
        if (teamFilter && item.teamId !== teamFilter && !item.teamName.toUpperCase().includes(teamFilter)) {
          return false;
        }
        if (q) {
          const hay = [
            item.registrationId,
            item.fullName,
            item.rollNumber,
            item.collegeName,
            item.email,
            item.phoneNumber,
            item.teamName,
            item.teamId,
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));

    return Response.json({ participants: list });
  } catch (err) {
    return jsonError(err);
  }
}
