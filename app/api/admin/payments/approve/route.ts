import { applyAdminPaymentDecision } from "@/lib/admin-payments";
import { jsonError, requireAdmin } from "@/lib/security";
import { adminApproveSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin(req);
    const body = await req.json().catch(() => null);
    const parsed = adminApproveSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Valid paymentId is required." }, { status: 400 });
    }

    const result = await applyAdminPaymentDecision({
      paymentId: parsed.data.paymentId,
      newStatus: "Approved",
      reason: null,
      admin,
    });

    return Response.json(result);
  } catch (err) {
    return jsonError(err);
  }
}
