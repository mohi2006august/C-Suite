import { adminDb } from "@/lib/firebase-admin";
import { getEventConfig } from "@/lib/event-config";
import { jsonError, requireAdmin, serializeTimestamp } from "@/lib/security";
import type { AuditLogRecord, ParticipantRecord, PaymentRecord, TeamRecord } from "@/lib/types";
import { isOfficialUpiConfigured } from "@/lib/upi";

export async function GET(req: Request) {
  try {
    const admin = await requireAdmin(req);
    const store = adminDb();

    const [partSnap, paySnap, teamSnap, logsSnap, config] = await Promise.all([
      store.collection("participants").get(),
      store.collection("payments").get(),
      store.collection("teams").get(),
      store.collection("auditLogs").orderBy("timestamp", "desc").limit(15).get(),
      getEventConfig(),
    ]);

    const participants = partSnap.docs.map((d) => d.data() as ParticipantRecord);
    const payments = paySnap.docs.map((d) => d.data() as PaymentRecord);
    const teams = teamSnap.docs.map((d) => d.data() as TeamRecord);

    const approvedRegistrations = participants.filter(
      (p) => p.registrationStatus === "Approved",
    ).length;
    const pendingVerifications = payments.filter(
      (p) => p.paymentStatus === "Pending Verification",
    ).length;
    const rejectedPayments = payments.filter(
      (p) => p.paymentStatus === "Rejected",
    ).length;
    const resubmissionRequired = payments.filter(
      (p) => p.paymentStatus === "Resubmission Required",
    ).length;
    const pendingPayment = payments.filter(
      (p) => p.paymentStatus === "Pending Payment",
    ).length;

    const totalVerifiedRevenue = payments
      .filter((p) => p.paymentStatus === "Approved")
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const incompleteTeams = teams.filter((t) => Number(t.memberCount ?? 0) < 4).length;
    const confirmedTeams = teams.filter((t) => t.teamStatus === "Confirmed").length;

    const auditLogs = logsSnap.docs.map((d) => {
      const log = d.data() as AuditLogRecord;
      return {
        id: d.id,
        adminUid: log.adminUid,
        action: log.action,
        recordId: log.recordId,
        previousStatus: log.previousStatus,
        newStatus: log.newStatus,
        reason: log.reason,
        timestamp: serializeTimestamp(log.timestamp),
      };
    });

    return Response.json({
      admin,
      metrics: {
        totalParticipants: participants.length,
        approvedRegistrations,
        pendingVerifications,
        rejectedPayments,
        resubmissionRequired,
        pendingPayment,
        totalTeams: teams.length,
        incompleteTeams,
        confirmedTeams,
        totalVerifiedRevenue,
      },
      eventConfig: {
        ...config,
        upiConfigured: isOfficialUpiConfigured(config.upiId),
      },
      auditLogs,
    });
  } catch (err) {
    return jsonError(err);
  }
}
