import { createHash, randomBytes, timingSafeEqual } from "crypto";
import type { Firestore } from "firebase-admin/firestore";
import { adminAuth, adminDb, FirebaseConfigError } from "@/lib/firebase-admin";
import type { AdminRecord } from "@/lib/types";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function generateTrackingToken(): string {
  return randomBytes(32).toString("hex");
}

export function generateTeamCode(): string {
  return randomBytes(4).toString("hex").toUpperCase();
}

export function safeHashMatch(expectedHash: string, candidateToken: string): boolean {
  const candidateHash = sha256(candidateToken);
  const a = Buffer.from(expectedHash, "hex");
  const b = Buffer.from(candidateHash, "hex");
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "local";
}

export async function enforceRateLimit(
  store: Firestore,
  namespace: string,
  ip: string,
  maxRequests = 30,
  windowMs = 10 * 60 * 1000,
): Promise<void> {
  const bucket = Math.floor(Date.now() / windowMs);
  const ref = store.doc(`rateLimits/${namespace}_${sha256(ip)}_${bucket}`);
  await store.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const count = Number(snap.data()?.n ?? 0);
    if (count >= maxRequests) {
      throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
    }
    tx.set(ref, { n: count + 1, updatedAt: Date.now() });
  });
}

export interface VerifiedAdmin {
  uid: string;
  name: string;
  email: string;
  role: "admin" | "superadmin";
}

export async function requireAdmin(req: Request): Promise<VerifiedAdmin> {
  const header = req.headers.get("authorization") ?? "";
  if (!header.startsWith("Bearer ")) {
    throw new HttpError(401, "Authentication required.");
  }
  const idToken = header.slice(7).trim();
  if (!idToken) {
    throw new HttpError(401, "Missing Firebase ID token.");
  }

  let decoded;
  try {
    decoded = await adminAuth().verifyIdToken(idToken);
  } catch (err) {
    if (err instanceof FirebaseConfigError) throw err;
    throw new HttpError(401, "Invalid or expired session. Please sign in again.");
  }

  const adminSnap = await adminDb().doc(`admins/${decoded.uid}`).get();
  if (!adminSnap.exists) {
    throw new HttpError(403, "Forbidden: account is not an authorised organiser admin.");
  }

  const data = adminSnap.data() as Partial<AdminRecord>;
  return {
    uid: decoded.uid,
    name: data.name ?? decoded.name ?? "Organiser",
    email: data.email ?? decoded.email ?? "",
    role: data.role === "superadmin" ? "superadmin" : "admin",
  };
}

export function jsonError(err: unknown) {
  if (err instanceof HttpError) {
    return Response.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof FirebaseConfigError) {
    return Response.json({ error: err.message }, { status: 503 });
  }
  console.error("Unhandled API error:", err instanceof Error ? err.message : "unknown");
  return Response.json({ error: "Service temporarily unavailable." }, { status: 500 });
}

export function serializeTimestamp(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val;
  if (val instanceof Date) return val.toISOString();
  if (typeof val === "object" && val !== null && "toDate" in val) {
    try {
      return (val as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return null;
    }
  }
  return null;
}
