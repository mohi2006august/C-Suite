import { getEventConfig } from "@/lib/event-config";
import { jsonError } from "@/lib/security";
import { isOfficialUpiConfigured } from "@/lib/upi";

export async function GET() {
  try {
    const config = await getEventConfig();
    return Response.json({
      eventName: config.eventName,
      eventDate: config.eventDate,
      venue: config.venue,
      registrationFee: config.registrationFee,
      registrationDeadline: config.registrationDeadline,
      upiId: config.upiId,
      upiRecipientName: config.upiRecipientName,
      paymentInstructions: config.paymentInstructions,
      registrationEnabled: config.registrationEnabled,
      upiConfigured: isOfficialUpiConfigured(config.upiId),
    });
  } catch (err) {
    return jsonError(err);
  }
}
