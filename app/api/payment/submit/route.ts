import { adminBucket, adminDb, FieldValue } from "@/lib/firebase-admin";
import { verifyAndLoadParticipantStatus } from "@/lib/participant-lookup";
import { enforceRateLimit, getClientIp, HttpError, jsonError } from "@/lib/security";
import { detectAllowedImage, utrSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const form = await req.formData().catch(() => null);
    if (!form) {
      return Response.json({ error: "Invalid multipart form submission." }, { status: 400 });
    }

    const registrationId = String(form.get("registrationId") ?? "").trim().toUpperCase();
    const token = String(form.get("token") ?? "").trim();
    const utrRaw = String(form.get("transactionReference") ?? "");
    const file = form.get("screenshot");

    const utrParsed = utrSchema.safeParse(utrRaw);
    if (!utrParsed.success) {
      return Response.json(
        { error: utrParsed.error.issues[0]?.message || "Invalid UTR reference." },
        { status: 400 },
      );
    }

    if (!(file instanceof File)) {
      return Response.json({ error: "Payment screenshot is required." }, { status: 400 });
    }

    const store = adminDb();
    await enforceRateLimit(store, "payment_submit", getClientIp(req), 20, 10 * 60 * 1000);

    const { participantRef, paymentRef, participant, payment } =
      await verifyAndLoadParticipantStatus(registrationId, token);

    if (
      payment.paymentStatus !== "Pending Payment" &&
      payment.paymentStatus !== "Resubmission Required"
    ) {
      throw new HttpError(
        409,
        `Payment proof cannot be submitted when status is "${payment.paymentStatus}".`,
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const imgCheck = detectAllowedImage(buffer, file.type, file.name);
    if (!imgCheck.ok) {
      return Response.json({ error: imgCheck.error }, { status: 400 });
    }

    // Upload privately to Firebase Storage (never public)
    const storagePath = `payments/${participant.registrationId}/${Date.now()}.${imgCheck.ext}`;
    const bucket = adminBucket();
    await bucket.file(storagePath).save(buffer, {
      resumable: false,
      metadata: {
        contentType: imgCheck.contentType,
        metadata: {
          registrationId: participant.registrationId,
          participantId: participant.participantId,
        },
      },
    });

    const now = FieldValue.serverTimestamp();
    await store.runTransaction(async (tx) => {
      const pSnap = await tx.get(paymentRef);
      const latestStatus = (pSnap.data() as { paymentStatus?: string } | undefined)?.paymentStatus;
      if (
        latestStatus &&
        latestStatus !== "Pending Payment" &&
        latestStatus !== "Resubmission Required"
      ) {
        throw new HttpError(409, "Payment proof has already been submitted.");
      }

      tx.set(
        paymentRef,
        {
          paymentId: participant.registrationId,
          participantId: participant.participantId,
          registrationId: participant.registrationId,
          amount: payment.amount ?? 299,
          transactionReference: utrParsed.data,
          screenshotStoragePath: storagePath,
          paymentStatus: "Pending Verification",
          submittedAt: now,
          verifiedBy: null,
          verifiedAt: null,
          rejectionReason: null,
        },
        { merge: true },
      );

      tx.update(participantRef, {
        registrationStatus: "Pending Verification",
        updatedAt: now,
      });
    });

    return Response.json({
      ok: true,
      registrationId: participant.registrationId,
      paymentStatus: "Pending Verification",
      registrationStatus: "Pending Verification",
      transactionReference: utrParsed.data,
    });
  } catch (err) {
    return jsonError(err);
  }
}
