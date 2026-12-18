import { adminBucket, adminDb } from "@/lib/firebase-admin";
import { HttpError, jsonError, requireAdmin } from "@/lib/security";
import type { PaymentRecord } from "@/lib/types";

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const url = new URL(req.url);
    const paymentId = (url.searchParams.get("paymentId") ?? "").trim().toUpperCase();
    if (!paymentId) {
      throw new HttpError(400, "paymentId query parameter is required.");
    }

    const paySnap = await adminDb().doc(`payments/${paymentId}`).get();
    if (!paySnap.exists) {
      throw new HttpError(404, "Payment record not found.");
    }

    const payment = paySnap.data() as PaymentRecord;
    if (!payment.screenshotStoragePath) {
      throw new HttpError(404, "No screenshot uploaded for this payment.");
    }

    const file = adminBucket().file(payment.screenshotStoragePath);
    const [exists] = await file.exists();
    if (!exists) {
      throw new HttpError(404, "Screenshot file not found in Storage.");
    }

    const [buffer] = await file.download();
    const contentType = payment.screenshotStoragePath.endsWith(".png")
      ? "image/png"
      : "image/jpeg";

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
