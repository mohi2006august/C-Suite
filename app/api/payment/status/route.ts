import { adminDb } from "@/lib/firebase-admin";
import { verifyAndLoadParticipantStatus } from "@/lib/participant-lookup";
import { enforceRateLimit, getClientIp, jsonError } from "@/lib/security";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const registrationId = url.searchParams.get("registrationId") ?? "";
    const token = req.headers.get("x-tracking-token") ?? "";

    const store = adminDb();
    await enforceRateLimit(store, "payment_status", getClientIp(req), 40, 10 * 60 * 1000);

    const { view } = await verifyAndLoadParticipantStatus(registrationId, token);
    return Response.json(view);
  } catch (err) {
    return jsonError(err);
  }
}
