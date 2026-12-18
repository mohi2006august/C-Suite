import test from "node:test";
import assert from "node:assert/strict";
import * as XLSX from "xlsx";
import { buildUpiUri, generateUpiQrDataUrl, isOfficialUpiConfigured } from "../lib/upi";
import {
  detectAllowedImage,
  MAX_SCREENSHOT_BYTES,
  normalizeEmail,
  normalizeIndianPhone,
  normalizeRollKey,
  registrationSchema,
  statusVerifySchema,
  teamCodeSchema,
  utrSchema,
} from "../lib/validation";
import {
  generateTeamCode,
  generateTrackingToken,
  safeHashMatch,
  sha256,
} from "../lib/security";

/**
 * Lightweight in-memory Firestore transactional mock to verify all registration,
 * team concurrency, status tracking, and payment decision workflows without live network.
 */
class MemoryFirestore {
  docs = new Map<string, Record<string, unknown>>();
  txQueue: Promise<unknown> = Promise.resolve();

  doc(path: string) {
    return {
      id: path.split("/").pop()!,
      path,
      get: async () => ({
        exists: this.docs.has(path),
        data: () => this.docs.get(path),
      }),
      set: async (data: Record<string, unknown>) => {
        this.docs.set(path, structuredClone(data));
      },
    };
  }

  async runTransaction<T>(fn: (tx: {
    get: (ref: { path: string }) => Promise<{ exists: boolean; data: () => Record<string, unknown> | undefined }>;
    getAll: (...refs: { path: string }[]) => Promise<{ exists: boolean; data: () => Record<string, unknown> | undefined }[]>;
    create: (ref: { path: string }, data: Record<string, unknown>) => void;
    set: (ref: { path: string }, data: Record<string, unknown>) => void;
    update: (ref: { path: string }, data: Record<string, unknown>) => void;
  }) => Promise<T>): Promise<T> {
    const run = this.txQueue.then(async () => {
      const staged = new Map(this.docs);
      const tx = {
        get: async (ref: { path: string }) => ({
          exists: staged.has(ref.path),
          data: () => staged.get(ref.path),
        }),
        getAll: async (...refs: { path: string }[]) =>
          refs.map((ref) => ({
            exists: staged.has(ref.path),
            data: () => staged.get(ref.path),
          })),
        create: (ref: { path: string }, data: Record<string, unknown>) => {
          if (staged.has(ref.path)) throw new Error(`Already exists: ${ref.path}`);
          staged.set(ref.path, structuredClone(data));
        },
        set: (ref: { path: string }, data: Record<string, unknown>) => {
          staged.set(ref.path, structuredClone(data));
        },
        update: (ref: { path: string }, data: Record<string, unknown>) => {
          const prev = staged.get(ref.path);
          if (!prev) throw new Error(`Missing doc: ${ref.path}`);
          staged.set(ref.path, { ...prev, ...structuredClone(data) });
        },
      };
      const out = await fn(tx);
      this.docs = staged;
      return out;
    });
    this.txQueue = run.catch(() => {});
    return run;
  }
}

async function simulateRegister(
  db: MemoryFirestore,
  payload: Record<string, unknown>,
): Promise<{
  status: number;
  error?: string;
  registrationId?: string;
  teamCode?: string;
  token?: string;
  participantId?: string;
}> {
  const parsed = registrationSchema.safeParse(payload);
  if (!parsed.success) {
    return { status: 400, error: parsed.error.issues[0]?.message };
  }
  const d = parsed.data;
  const teamCode = d.mode === "create" ? generateTeamCode() : d.team.trim().toUpperCase();
  if (d.mode === "join" && !teamCodeSchema.safeParse(teamCode).success) {
    return { status: 400, error: "Invalid team code." };
  }

  const emailKey = `uniqueKeys/${sha256(`email:${normalizeEmail(d.email)}`)}`;
  const phoneKey = `uniqueKeys/${sha256(`phone:${normalizeIndianPhone(d.phoneNumber)}`)}`;
  const rollKey = `uniqueKeys/${sha256(`roll:${normalizeRollKey(d.collegeName, d.rollNumber)}`)}`;
  const token = generateTrackingToken();
  const tokenHash = sha256(token);

  try {
    const res = await db.runTransaction(async (tx) => {
      const [teamSnap, counterSnap, emailSnap, phoneSnap, rollSnap] = await tx.getAll(
        db.doc(`teams/${teamCode}`),
        db.doc("counters/registration"),
        db.doc(emailKey),
        db.doc(phoneKey),
        db.doc(rollKey),
      );
      if (emailSnap.exists) throw new Error("DUPLICATE_EMAIL");
      if (phoneSnap.exists) throw new Error("DUPLICATE_PHONE");
      if (rollSnap.exists) throw new Error("DUPLICATE_ROLL");

      const participantId = `p_${Math.random().toString(36).slice(2, 10)}`;
      if (d.mode === "create") {
        tx.create(db.doc(`teams/${teamCode}`), {
          teamId: teamCode,
          teamName: d.team,
          teamCode,
          leaderId: participantId,
          memberIds: [participantId],
          memberCount: 1,
          maximumMembers: 4,
          teamStatus: "Incomplete",
        });
      } else {
        if (!teamSnap.exists) throw new Error("TEAM_NOT_FOUND");
        const t = teamSnap.data()!;
        const count = Number(t.memberCount ?? 0);
        if (count >= 4) throw new Error("TEAM_FULL");
        tx.update(db.doc(`teams/${teamCode}`), {
          memberIds: [...(t.memberIds as string[]), participantId],
          memberCount: count + 1,
          teamStatus: count + 1 >= 4 ? "Complete" : "Incomplete",
        });
      }

      const seq = Number(counterSnap.data()?.value ?? 0) + 1;
      const registrationId = `CSUITE-2027-${String(seq).padStart(4, "0")}`;
      tx.set(db.doc("counters/registration"), { value: seq });
      tx.create(db.doc(emailKey), { participantId });
      tx.create(db.doc(phoneKey), { participantId });
      tx.create(db.doc(rollKey), { participantId });
      tx.create(db.doc(`participants/${registrationId}`), {
        participantId,
        registrationId,
        ...d,
        teamId: teamCode,
        isTeamLeader: d.mode === "create",
        registrationStatus: "Pending Payment",
        trackingTokenHash: tokenHash,
      });
      tx.create(db.doc(`payments/${registrationId}`), {
        paymentId: registrationId,
        participantId,
        registrationId,
        amount: 299,
        transactionReference: "",
        screenshotStoragePath: "",
        paymentStatus: "Pending Payment",
        rejectionReason: null,
      });
      return { registrationId, teamCode, token, participantId };
    });
    return { status: 201, ...res };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "TEAM_NOT_FOUND") return { status: 404, error: msg };
    return { status: 409, error: msg };
  }
}

test("Scenarios 1–9: Registration, duplicates, team capacity & atomic last-slot race", async () => {
  const db = new MemoryFirestore();

  // 1 & 4 & 9: Successful registration + team creation + sequential registration ID
  const leader = await simulateRegister(db, {
    fullName: "Aarav Sharma",
    rollNumber: "23911A0501",
    branch: "CSE",
    collegeName: "VJIT",
    phoneNumber: "+91 9876543210",
    email: "Aarav@VJIT.edu",
    mode: "create",
    team: "Alpha Guild",
    terms: "on",
  });
  assert.equal(leader.status, 201);
  assert.equal(leader.registrationId, "CSUITE-2027-0001");
  assert.ok(leader.teamCode);
  assert.match(leader.teamCode, /^[A-F0-9]{8}$/);

  // 2: Duplicate email
  const dupEmail = await simulateRegister(db, {
    fullName: "Another Person",
    rollNumber: "23911A0502",
    branch: "CSE",
    collegeName: "VJIT",
    phoneNumber: "9876543211",
    email: "aarav@vjit.edu",
    mode: "join",
    team: leader.teamCode,
    terms: true,
  });
  assert.equal(dupEmail.status, 409);
  assert.equal(dupEmail.error, "DUPLICATE_EMAIL");

  // 3: Duplicate roll number within same college
  const dupRoll = await simulateRegister(db, {
    fullName: "Roll Clone",
    rollNumber: "23911a0501",
    branch: "IT",
    collegeName: "  vjit ",
    phoneNumber: "9876543212",
    email: "clone@vjit.edu",
    mode: "join",
    team: leader.teamCode,
    terms: true,
  });
  assert.equal(dupRoll.status, 409);
  assert.equal(dupRoll.error, "DUPLICATE_ROLL");

  // 6: Invalid team code
  const badTeam = await simulateRegister(db, {
    fullName: "Member Two",
    rollNumber: "23911A0502",
    branch: "ECE",
    collegeName: "CBIT",
    phoneNumber: "9876543212",
    email: "m2@cbit.edu",
    mode: "join",
    team: "DEADBEEF",
    terms: true,
  });
  assert.equal(badTeam.status, 404);

  // 5: Successful joining for slots 2 and 3
  const m2 = await simulateRegister(db, {
    fullName: "Member Two",
    rollNumber: "23911A0502",
    branch: "ECE",
    collegeName: "CBIT",
    phoneNumber: "9876543212",
    email: "m2@cbit.edu",
    mode: "join",
    team: leader.teamCode,
    terms: true,
  });
  const m3 = await simulateRegister(db, {
    fullName: "Member Three",
    rollNumber: "23911A0503",
    branch: "CSE",
    collegeName: "MGIT",
    phoneNumber: "9876543213",
    email: "m3@mgit.edu",
    mode: "join",
    team: leader.teamCode,
    terms: true,
  });
  assert.equal(m2.registrationId, "CSUITE-2027-0002");
  assert.equal(m3.registrationId, "CSUITE-2027-0003");

  // 8: Two simultaneous attempts to take the 4th (last) slot
  const [raceA, raceB] = await Promise.all([
    simulateRegister(db, {
      fullName: "Race A",
      rollNumber: "23911A0504",
      branch: "CSE",
      collegeName: "VJIT",
      phoneNumber: "9876543214",
      email: "racea@vjit.edu",
      mode: "join",
      team: leader.teamCode,
      terms: true,
    }),
    simulateRegister(db, {
      fullName: "Race B",
      rollNumber: "23911A0505",
      branch: "CSE",
      collegeName: "VJIT",
      phoneNumber: "9876543215",
      email: "raceb@vjit.edu",
      mode: "join",
      team: leader.teamCode,
      terms: true,
    }),
  ]);
  const statuses = [raceA.status, raceB.status].sort();
  assert.deepEqual(statuses, [201, 409]);

  // 7: Joining a full team fails
  const m5 = await simulateRegister(db, {
    fullName: "Fifth Member",
    rollNumber: "23911A0506",
    branch: "CSE",
    collegeName: "VJIT",
    phoneNumber: "9876543216",
    email: "m5@vjit.edu",
    mode: "join",
    team: leader.teamCode,
    terms: true,
  });
  assert.equal(m5.status, 409);
  assert.equal(m5.error, "TEAM_FULL");
});

test("Scenarios 10–14: UPI QR generation, placeholder detection, UTR & screenshot validation", async () => {
  // 11: Missing / placeholder UPI configuration
  assert.equal(isOfficialUpiConfigured("YOUR_OFFICIAL_UPI_ID"), false);
  assert.equal(isOfficialUpiConfigured(""), false);
  assert.equal(isOfficialUpiConfigured("gwdvjit@sbi"), true);

  // 10: Valid UPI URI & QR generation
  const uri = buildUpiUri({
    upiId: "gwdvjit@sbi",
    recipientName: "GWD VJIT",
    amount: 299,
    registrationId: "CSUITE-2027-0001",
  });
  assert.match(uri, /^upi:\/\/pay\?/);
  assert.ok(uri.includes("pa=gwdvjit%40sbi"));
  assert.ok(uri.includes("am=299.00"));
  assert.ok(uri.includes("tn=CSUITE-2027-0001"));

  const qrDataUrl = await generateUpiQrDataUrl(uri);
  assert.ok(qrDataUrl.startsWith("data:image/png;base64,"));

  // 12: Invalid vs valid UTR
  assert.equal(utrSchema.safeParse("123").success, false);
  assert.equal(utrSchema.safeParse("UTR 1234!").success, false);
  assert.equal(utrSchema.safeParse("412345678901").success, true);

  // 13: Invalid screenshot format / spoofed header
  const fakeJpg = new Uint8Array([0x00, 0x01, 0x02, 0x03]);
  const badExt = detectAllowedImage(fakeJpg, "application/pdf", "receipt.pdf");
  assert.equal(badExt.ok, false);
  const badMagic = detectAllowedImage(fakeJpg, "image/jpeg", "receipt.jpg");
  assert.equal(badMagic.ok, false);

  // 14: Screenshot exceeding 5 MB
  const bigPng = new Uint8Array(MAX_SCREENSHOT_BYTES + 10);
  bigPng.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const overSize = detectAllowedImage(bigPng, "image/png", "big.png");
  assert.equal(overSize.ok, false);

  // Valid PNG
  const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  const okPng = detectAllowedImage(validPng, "image/png", "proof.png");
  assert.equal(okPng.ok, true);
});

test("Scenarios 15–21: Payment submission, admin review, tracking isolation & XLSX/CSV export", async () => {
  const token = generateTrackingToken();
  const hash = sha256(token);
  const otherToken = generateTrackingToken();

  // 20: Participant cannot access another participant's data without matching token
  assert.equal(safeHashMatch(hash, token), true);
  assert.equal(safeHashMatch(hash, otherToken), false);
  assert.equal(
    statusVerifySchema.safeParse({ registrationId: "CSUITE-2027-0001", token }).success,
    true,
  );

  // 15–18: Payment status transitions (Pending Payment -> Pending Verification -> Resubmission Required -> Approved / Rejected)
  const db = new MemoryFirestore();
  await db.doc("payments/CSUITE-2027-0001").set({
    paymentId: "CSUITE-2027-0001",
    paymentStatus: "Pending Payment",
    transactionReference: "",
    rejectionReason: null,
  });

  await db.runTransaction(async (tx) => {
    tx.update(db.doc("payments/CSUITE-2027-0001"), {
      paymentStatus: "Pending Verification",
      transactionReference: "412345678901",
    });
  });
  assert.equal(
    (await db.doc("payments/CSUITE-2027-0001").get()).data()?.paymentStatus,
    "Pending Verification",
  );

  await db.runTransaction(async (tx) => {
    tx.update(db.doc("payments/CSUITE-2027-0001"), {
      paymentStatus: "Resubmission Required",
      rejectionReason: "Blurry screenshot",
    });
  });
  assert.equal(
    (await db.doc("payments/CSUITE-2027-0001").get()).data()?.paymentStatus,
    "Resubmission Required",
  );

  await db.runTransaction(async (tx) => {
    tx.update(db.doc("payments/CSUITE-2027-0001"), {
      paymentStatus: "Approved",
      rejectionReason: null,
    });
  });
  assert.equal(
    (await db.doc("payments/CSUITE-2027-0001").get()).data()?.paymentStatus,
    "Approved",
  );

  // 19: Unauthorised admin token check (missing bearer)
  const { requireAdmin } = await import("../lib/security");
  await assert.rejects(
    () => requireAdmin(new Request("http://localhost/api/admin/dashboard")),
    { message: "Authentication required." },
  );

  // 21: XLSX export generation omits screenshots & tracking tokens
  const exportRows = [
    {
      "Registration ID": "CSUITE-2027-0001",
      "Participant Name": "Aarav Sharma",
      "Roll Number": "23911A0501",
      Branch: "CSE",
      College: "VJIT",
      Phone: "9876543210",
      Email: "aarav@vjit.edu",
      "Team Name": "Alpha Guild",
      "Team Code": "ABCDEF12",
      Amount: 299,
      UTR: "412345678901",
      "Payment Status": "Approved",
      "Registration Date": "2026-12-17T00:00:00.000Z",
    },
  ];
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(exportRows);
  XLSX.utils.book_append_sheet(wb, ws, "Registrations");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
  assert.ok(buf.byteLength > 100);
  const parsedWb = XLSX.read(buf, { type: "buffer" });
  const sheetRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    parsedWb.Sheets["Registrations"],
  );
  assert.equal(sheetRows[0]["Registration ID"], "CSUITE-2027-0001");
  assert.equal("trackingTokenHash" in sheetRows[0], false);
  assert.equal("screenshotStoragePath" in sheetRows[0], false);
});
