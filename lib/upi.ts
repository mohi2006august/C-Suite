import QRCode from "qrcode";

export function isOfficialUpiConfigured(upiId: string | undefined | null): boolean {
  if (!upiId) return false;
  const trimmed = upiId.trim();
  if (!trimmed || trimmed === "YOUR_OFFICIAL_UPI_ID") return false;
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/.test(trimmed);
}

export function buildUpiUri({
  upiId,
  recipientName,
  amount,
  registrationId,
}: {
  upiId: string;
  recipientName: string;
  amount: number;
  registrationId: string;
}): string {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: recipientName.trim(),
    am: amount.toFixed(2),
    cu: "INR",
    tn: registrationId.trim(),
  });
  return `upi://pay?${params.toString()}`;
}

export async function generateUpiQrDataUrl(upiUri: string): Promise<string> {
  return QRCode.toDataURL(upiUri, {
    width: 360,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#0F132E",
      light: "#FFFFFF",
    },
  });
}

export async function generateUpiQrBuffer(upiUri: string): Promise<Buffer> {
  return QRCode.toBuffer(upiUri, {
    type: "png",
    width: 512,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#0F132E",
      light: "#FFFFFF",
    },
  });
}
