import { applyAdminPaymentDecision } from "@/lib/admin-payments";
import { jsonError, requireAdmin } from "@/lib/security";
import { adminRejectSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin(req);
    const body = await req.json().catch(() => null);
    const parsed = adminRejectSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Resubmission reason is required." },
        { status: 400 },
      );
    }

    const result = await applyAdminPaymentDecision({
      paymentId: parsed.data.paymentId,
      newStatus: "Resubmission Required",
      reason: parsed.data.reason,
      admin,
    });

    return Response.json(result);
  } catch (err) {
    return jsonError(err);
  }
}
