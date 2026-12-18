import { adminDb } from "@/lib/firebase-admin";
import { verifyAndLoadParticipantStatus } from "@/lib/participant-lookup";
import { enforceRateLimit, getClientIp, jsonError } from "@/lib/security";
import { statusVerifySchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = statusVerifySchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Invalid tracking credentials." },
        { status: 400 },
      );
    }

    const store = adminDb();
    await enforceRateLimit(store, "status_verify", getClientIp(req), 30, 10 * 60 * 1000);

    const { view } = await verifyAndLoadParticipantStatus(
      parsed.data.registrationId,
      parsed.data.token,
    );
    return Response.json(view);
  } catch (err) {
    return jsonError(err);
  }
}
