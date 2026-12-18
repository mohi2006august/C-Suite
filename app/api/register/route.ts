import { adminDb } from "@/lib/firebase-admin";
import { registerParticipantInFirestore } from "@/lib/registration-service";
import { enforceRateLimit, getClientIp, jsonError } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const store = adminDb();
    await enforceRateLimit(store, "register", getClientIp(req), 30, 10 * 60 * 1000);

    const result = await registerParticipantInFirestore(store, body);
    return Response.json(result, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
