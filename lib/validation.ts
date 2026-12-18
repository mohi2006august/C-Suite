import { z } from "zod";

const cleanText = (min = 2, max = 120) => z.string().trim().min(min).max(max);

export function normalizeIndianPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function normalizeEmail(input: string): string {
  return input.trim().toLowerCase();
}

export function normalizeRollKey(collegeName: string, rollNumber: string): string {
  const college = collegeName.trim().toLowerCase().replace(/\s+/g, " ");
  const roll = rollNumber.trim().toLowerCase().replace(/\s+/g, "");
  return `${college}|${roll}`;
}

export const personalInfoSchema = z.object({
  fullName: cleanText(2, 100),
  rollNumber: cleanText(2, 40),
  branch: cleanText(2, 80),
  collegeName: cleanText(2, 140),
  phoneNumber: z
    .string()
    .transform(normalizeIndianPhone)
    .pipe(
      z
        .string()
        .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
    ),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
});

export const registrationSchema = personalInfoSchema.extend({
  mode: z.enum(["create", "join"]),
  team: cleanText(2, 80),
  terms: z
    .union([z.literal("on"), z.literal(true), z.literal("true")])
    .refine((v) => v === "on" || v === true || v === "true", {
      message: "You must accept the terms and conditions.",
    }),
});

export const teamCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-F0-9]{8}$/, "Team code must be 8 hexadecimal characters.");

export const teamCreateSchema = z.object({
  teamName: cleanText(2, 80),
  registrationId: z.string().trim().min(6).max(32),
  token: z.string().trim().min(32).max(128),
});

export const teamJoinSchema = z.object({
  teamCode: teamCodeSchema,
  registrationId: z.string().trim().min(6).max(32),
  token: z.string().trim().min(32).max(128),
});

export const utrSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(
    /^[A-Z0-9]{8,32}$/,
    "Enter a valid 8–32 character alphanumeric UTR / UPI transaction reference.",
  );

export const statusVerifySchema = z.object({
  registrationId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^CSUITE-2027-\d{4,}$/, "Invalid registration ID format."),
  token: z.string().trim().min(32, "Invalid tracking token.").max(128),
});

export const adminApproveSchema = z.object({
  paymentId: z.string().trim().min(4).max(64),
});

export const adminRejectSchema = z.object({
  paymentId: z.string().trim().min(4).max(64),
  reason: cleanText(3, 500),
});

export const eventConfigUpdateSchema = z.object({
  eventName: cleanText(2, 100),
  eventDate: cleanText(2, 100),
  venue: cleanText(2, 160),
  registrationFee: z.coerce.number().int().min(1).max(50000),
  registrationDeadline: cleanText(2, 100),
  upiId: z
    .string()
    .trim()
    .min(3)
    .max(100)
    .refine(
      (v) => v === "YOUR_OFFICIAL_UPI_ID" || /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/.test(v),
      "Enter a valid UPI ID (e.g. name@bank) or YOUR_OFFICIAL_UPI_ID placeholder.",
    ),
  upiRecipientName: cleanText(2, 80),
  paymentInstructions: z.array(cleanText(3, 240)).min(1).max(12),
  registrationEnabled: z.boolean(),
});

export const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024; // 5 MB

export function detectAllowedImage(
  buffer: Uint8Array,
  mimeType: string,
  fileName: string,
): { ok: true; ext: "jpg" | "png"; contentType: "image/jpeg" | "image/png" } | { ok: false; error: string } {
  const lowerName = fileName.toLowerCase();
  const validExt =
    lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg") || lowerName.endsWith(".png");
  const validMime =
    mimeType === "image/jpeg" || mimeType === "image/jpg" || mimeType === "image/png";

  if (!validExt || !validMime) {
    return { ok: false, error: "Only JPG, JPEG, and PNG screenshots are allowed." };
  }
  if (buffer.byteLength === 0) {
    return { ok: false, error: "Uploaded screenshot file is empty." };
  }
  if (buffer.byteLength > MAX_SCREENSHOT_BYTES) {
    return { ok: false, error: "Screenshot must be 5 MB or smaller." };
  }

  // Magic-byte verification prevents spoofed extensions
  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;

  if (isJpeg) return { ok: true, ext: "jpg", contentType: "image/jpeg" };
  if (isPng) return { ok: true, ext: "png", contentType: "image/png" };

  return { ok: false, error: "File content is not a valid JPG or PNG image." };
}
