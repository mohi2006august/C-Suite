import { getEventConfig } from "@/lib/event-config";
import { jsonError } from "@/lib/security";
import {
  buildUpiUri,
  generateUpiQrBuffer,
  generateUpiQrDataUrl,
  isOfficialUpiConfigured,
} from "@/lib/upi";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const rawRegId = url.searchParams.get("registrationId")?.trim().toUpperCase() || "CSUITE-2027";
    const registrationId = /^CSUITE-2027(-\d{4,})?$/.test(rawRegId)
      ? rawRegId
      : "CSUITE-2027";
    const format = url.searchParams.get("format") || "json";

    const config = await getEventConfig();
    const configured = isOfficialUpiConfigured(config.upiId);

    if (!configured) {
      if (format === "png") {
        return Response.json(
          {
            configured: false,
            error: "Official UPI ID has not been configured by the organisers yet.",
          },
          { status: 422 },
        );
      }
      return Response.json({
        configured: false,
        placeholder: true,
        upiId: config.upiId,
        upiRecipientName: config.upiRecipientName,
        amount: config.registrationFee,
        registrationId,
        upiUri: null,
        qrDataUrl: null,
        message:
          "Official UPI details are pending organiser configuration. Do not send payments until an official UPI ID is published.",
      });
    }

    const upiUri = buildUpiUri({
      upiId: config.upiId,
      recipientName: config.upiRecipientName,
      amount: config.registrationFee,
      registrationId,
    });

    if (format === "png") {
      const pngBuffer = await generateUpiQrBuffer(upiUri);
      return new Response(new Uint8Array(pngBuffer), {
        status: 200,
        headers: {
          "Content-Type": "image/png",
          "Content-Disposition": `attachment; filename="csuite-upi-${registrationId}.png"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const qrDataUrl = await generateUpiQrDataUrl(upiUri);
    return Response.json({
      configured: true,
      placeholder: false,
      upiId: config.upiId,
      upiRecipientName: config.upiRecipientName,
      amount: config.registrationFee,
      registrationId,
      upiUri,
      qrDataUrl,
    });
  } catch (err) {
    return jsonError(err);
  }
}
