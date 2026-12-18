import { adminDb, FieldValue } from "@/lib/firebase-admin";
import { getEventConfig } from "@/lib/event-config";
import { jsonError, requireAdmin } from "@/lib/security";
import { buildUpiUri, generateUpiQrDataUrl, isOfficialUpiConfigured } from "@/lib/upi";
import { eventConfigUpdateSchema } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const config = await getEventConfig();
    return Response.json({
      ...config,
      upiConfigured: isOfficialUpiConfigured(config.upiId),
    });
  } catch (err) {
    return jsonError(err);
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await requireAdmin(req);
    const body = await req.json().catch(() => null);
    const parsed = eventConfigUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Invalid configuration payload." },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const configured = isOfficialUpiConfigured(d.upiId);
    const upiQrImage = configured
      ? await generateUpiQrDataUrl(
          buildUpiUri({
            upiId: d.upiId,
            recipientName: d.upiRecipientName,
            amount: d.registrationFee,
            registrationId: "CSUITE-2027",
          }),
        )
      : "";

    const store = adminDb();
    const now = FieldValue.serverTimestamp();

    await store.doc("eventConfig/current").set({
      ...d,
      upiQrImage,
      updatedAt: now,
    });

    await store.collection("auditLogs").add({
      adminUid: admin.uid,
      action: "EVENT_CONFIG_UPDATED",
      recordId: "eventConfig/current",
      previousStatus: "config",
      newStatus: configured ? `UPI:${d.upiId}` : "UPI:PLACEHOLDER",
      reason: "Admin updated event and UPI payment settings",
      timestamp: now,
    });

    return Response.json({
      ...d,
      upiQrImage,
      upiConfigured: configured,
    });
  } catch (err) {
    return jsonError(err);
  }
}
