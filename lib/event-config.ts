import { adminDb, FieldValue, isFirebaseAdminConfigured } from "@/lib/firebase-admin";
import type { EventConfigRecord } from "@/lib/types";
import { buildUpiUri, generateUpiQrDataUrl, isOfficialUpiConfigured } from "@/lib/upi";

export const DEFAULT_EVENT_CONFIG: EventConfigRecord = {
  eventName: "The C-Suite",
  eventDate: "6–7 January 2027 (Proposed)",
  venue: "To be confirmed",
  registrationFee: 299,
  registrationDeadline: "To be announced",
  upiId: "YOUR_OFFICIAL_UPI_ID",
  upiRecipientName: "GWD VJIT",
  upiQrImage: "",
  paymentInstructions: [
    "Open any supported UPI payment app (GPay, PhonePe, Paytm, BHIM).",
    "Scan the official QR code shown on this page.",
    "Verify the recipient name and exact ₹299 amount before paying.",
    "Complete the payment and note your 12-digit UTR / transaction reference.",
    "Return here, enter the UTR, and upload your payment screenshot.",
  ],
  registrationEnabled: true,
};

export async function getEventConfig(): Promise<EventConfigRecord> {
  if (!isFirebaseAdminConfigured()) {
    const uri = buildUpiUri({
      upiId: DEFAULT_EVENT_CONFIG.upiId,
      recipientName: DEFAULT_EVENT_CONFIG.upiRecipientName,
      amount: DEFAULT_EVENT_CONFIG.registrationFee,
      registrationId: "CSUITE-2027",
    });
    const qr = isOfficialUpiConfigured(DEFAULT_EVENT_CONFIG.upiId)
      ? await generateUpiQrDataUrl(uri)
      : "";
    return { ...DEFAULT_EVENT_CONFIG, upiQrImage: qr };
  }

  const db = adminDb();
  const ref = db.doc("eventConfig/current");
  const snap = await ref.get();

  if (!snap.exists) {
    const initial: EventConfigRecord = {
      ...DEFAULT_EVENT_CONFIG,
      updatedAt: FieldValue.serverTimestamp(),
    };
    await ref.set(initial);
    return DEFAULT_EVENT_CONFIG;
  }

  const data = snap.data() as Partial<EventConfigRecord>;
  return {
    eventName: data.eventName ?? DEFAULT_EVENT_CONFIG.eventName,
    eventDate: data.eventDate ?? DEFAULT_EVENT_CONFIG.eventDate,
    venue: data.venue ?? DEFAULT_EVENT_CONFIG.venue,
    registrationFee:
      typeof data.registrationFee === "number"
        ? data.registrationFee
        : DEFAULT_EVENT_CONFIG.registrationFee,
    registrationDeadline:
      data.registrationDeadline ?? DEFAULT_EVENT_CONFIG.registrationDeadline,
    upiId: data.upiId ?? DEFAULT_EVENT_CONFIG.upiId,
    upiRecipientName: data.upiRecipientName ?? DEFAULT_EVENT_CONFIG.upiRecipientName,
    upiQrImage: data.upiQrImage ?? "",
    paymentInstructions:
      Array.isArray(data.paymentInstructions) && data.paymentInstructions.length > 0
        ? data.paymentInstructions
        : DEFAULT_EVENT_CONFIG.paymentInstructions,
    registrationEnabled:
      typeof data.registrationEnabled === "boolean"
        ? data.registrationEnabled
        : DEFAULT_EVENT_CONFIG.registrationEnabled,
  };
}
