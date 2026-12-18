import { adminDb } from "@/lib/firebase-admin";
import { jsonError, requireAdmin, serializeTimestamp } from "@/lib/security";
import type { ParticipantRecord, PaymentRecord, TeamRecord } from "@/lib/types";

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const url = new URL(req.url);
    const statusFilter = (url.searchParams.get("status") ?? "").trim();
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

    const store = adminDb();
    const [paySnap, partSnap, teamSnap] = await Promise.all([
      store.collection("payments").get(),
      store.collection("participants").get(),
      store.collection("teams").get(),
    ]);

    const partMap = new Map<string, ParticipantRecord>();
    partSnap.docs.forEach((d) => {
      const p = d.data() as ParticipantRecord;
      partMap.set(p.participantId, p);
    });

    const teamMap = new Map<string, TeamRecord>();
    teamSnap.docs.forEach((d) => {
      const t = d.data() as TeamRecord;
      teamMap.set(t.teamCode, t);
    });

    const payments = paySnap.docs
      .map((d) => {
        const pay = d.data() as PaymentRecord;
        const part = partMap.get(pay.participantId);
        const team = part ? teamMap.get(part.teamId) : undefined;
        return {
          paymentId: pay.paymentId,
          participantId: pay.participantId,
          registrationId: pay.registrationId,
          fullName: part?.fullName ?? "Unknown",
          rollNumber: part?.rollNumber ?? "",
          branch: part?.branch ?? "",
          collegeName: part?.collegeName ?? "",
          phoneNumber: part?.phoneNumber ?? "",
          email: part?.email ?? "",
          teamCode: part?.teamId ?? "",
          teamName: team?.teamName ?? "",
          amount: pay.amount,
          transactionReference: pay.transactionReference,
          hasScreenshot: Boolean(pay.screenshotStoragePath),
          paymentStatus: pay.paymentStatus,
          submittedAt: serializeTimestamp(pay.submittedAt),
          verifiedBy: pay.verifiedBy,
          verifiedAt: serializeTimestamp(pay.verifiedAt),
          rejectionReason: pay.rejectionReason,
        };
      })
      .filter((item) => {
        if (statusFilter && statusFilter !== "All" && item.paymentStatus !== statusFilter) {
          return false;
        }
        if (q) {
          const hay = [
            item.registrationId,
            item.fullName,
            item.transactionReference,
            item.collegeName,
            item.teamName,
            item.teamCode,
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));

    return Response.json({ payments });
  } catch (err) {
    return jsonError(err);
  }
}
