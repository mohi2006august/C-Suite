import { adminDb, FieldValue } from "@/lib/firebase-admin";
import { HttpError, type VerifiedAdmin } from "@/lib/security";
import type { ParticipantRecord, PaymentRecord, PaymentStatus, TeamRecord } from "@/lib/types";

export async function applyAdminPaymentDecision({
  paymentId,
  newStatus,
  reason,
  admin,
}: {
  paymentId: string;
  newStatus: Extract<PaymentStatus, "Approved" | "Rejected" | "Resubmission Required">;
  reason: string | null;
  admin: VerifiedAdmin;
}) {
  const store = adminDb();
  const paymentRef = store.doc(`payments/${paymentId}`);
  const now = FieldValue.serverTimestamp();

  return store.runTransaction(async (tx) => {
    const paySnap = await tx.get(paymentRef);
    if (!paySnap.exists) {
      throw new HttpError(404, "Payment record not found.");
    }

    const payment = paySnap.data() as PaymentRecord;
    const participantRef = store.doc(`participants/${payment.participantId}`);
    const partSnap = await tx.get(participantRef);
    if (!partSnap.exists) {
      throw new HttpError(404, "Associated participant record not found.");
    }

    const participant = partSnap.data() as ParticipantRecord;
    const teamRef = store.doc(`teams/${participant.teamId}`);
    const teamSnap = await tx.get(teamRef);
    const team = teamSnap.exists ? (teamSnap.data() as TeamRecord) : null;

    let teammateSnaps: FirebaseFirestore.DocumentSnapshot[] = [];
    if (team && Array.isArray(team.memberIds) && team.memberIds.length > 0) {
      const otherIds = team.memberIds.filter((id) => id !== participant.participantId);
      if (otherIds.length > 0) {
        teammateSnaps = await tx.getAll(
          ...otherIds.map((id) => store.doc(`participants/${id}`)),
        );
      }
    }

    const previousStatus = payment.paymentStatus;

    tx.update(paymentRef, {
      paymentStatus: newStatus,
      verifiedBy: admin.uid,
      verifiedAt: now,
      rejectionReason: newStatus === "Approved" ? null : reason,
    });

    tx.update(participantRef, {
      registrationStatus: newStatus,
      updatedAt: now,
    });

    if (team && teamSnap.exists) {
      const allOthersApproved =
        team.memberIds.length === 4 &&
        teammateSnaps.every(
          (s) => (s.data() as Partial<ParticipantRecord> | undefined)?.registrationStatus === "Approved",
        );

      const nextTeamStatus =
        newStatus === "Approved" && allOthersApproved
          ? "Confirmed"
          : team.memberCount >= 4
            ? "Complete"
            : "Incomplete";

      if (team.teamStatus !== nextTeamStatus) {
        tx.update(teamRef, { teamStatus: nextTeamStatus });
      }
    }

    const auditRef = store.collection("auditLogs").doc();
    tx.set(auditRef, {
      adminUid: admin.uid,
      action:
        newStatus === "Approved"
          ? "PAYMENT_APPROVED"
          : newStatus === "Rejected"
            ? "PAYMENT_REJECTED"
            : "PAYMENT_RESUBMISSION_REQUESTED",
      recordId: payment.registrationId,
      previousStatus,
      newStatus,
      reason: reason ?? "",
      timestamp: now,
    });

    return {
      paymentId: payment.paymentId,
      registrationId: payment.registrationId,
      previousStatus,
      newStatus,
      verifiedBy: admin.uid,
    };
  });
}
