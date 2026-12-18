import * as XLSX from "xlsx";
import { adminDb } from "@/lib/firebase-admin";
import { jsonError, requireAdmin, serializeTimestamp } from "@/lib/security";
import type { ParticipantRecord, PaymentRecord, TeamRecord } from "@/lib/types";

function escapeCsvCell(value: string | number): string {
  const s = String(value ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: Request) {
  try {
    await requireAdmin(req);
    const url = new URL(req.url);
    const format = (url.searchParams.get("format") ?? "csv").toLowerCase();

    const store = adminDb();
    const [partSnap, paySnap, teamSnap] = await Promise.all([
      store.collection("participants").get(),
      store.collection("payments").get(),
      store.collection("teams").get(),
    ]);

    const payMap = new Map<string, PaymentRecord>();
    paySnap.docs.forEach((d) => {
      const p = d.data() as PaymentRecord;
      payMap.set(p.registrationId, p);
    });

    const teamMap = new Map<string, TeamRecord>();
    teamSnap.docs.forEach((d) => {
      const t = d.data() as TeamRecord;
      teamMap.set(t.teamCode, t);
    });

    // Strictly omit payment screenshots and private tracking tokens
    const rows = partSnap.docs
      .map((d) => {
        const p = d.data() as ParticipantRecord;
        const pay = payMap.get(p.registrationId);
        const team = teamMap.get(p.teamId);
        return {
          "Registration ID": p.registrationId,
          "Participant Name": p.fullName,
          "Roll Number": p.rollNumber,
          Branch: p.branch,
          College: p.collegeName,
          Phone: p.phoneNumber,
          Email: p.email,
          "Team Name": team?.teamName ?? p.teamId,
          "Team Code": p.teamId,
          Amount: pay?.amount ?? 299,
          UTR: pay?.transactionReference ?? "",
          "Payment Status": pay?.paymentStatus ?? p.registrationStatus,
          "Registration Date": serializeTimestamp(p.createdAt) ?? "",
        };
      })
      .sort((a, b) => a["Registration ID"].localeCompare(b["Registration ID"]));

    if (format === "xlsx") {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, "Registrations");
      const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
      return new Response(new Uint8Array(buf), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": 'attachment; filename="csuite-registrations.xlsx"',
          "Cache-Control": "no-store",
        },
      });
    }

    const headers = [
      "Registration ID",
      "Participant Name",
      "Roll Number",
      "Branch",
      "College",
      "Phone",
      "Email",
      "Team Name",
      "Team Code",
      "Amount",
      "UTR",
      "Payment Status",
      "Registration Date",
    ] as const;

    const csvLines = [
      headers.map((h) => escapeCsvCell(h)).join(","),
      ...rows.map((r) => headers.map((h) => escapeCsvCell(r[h])).join(",")),
    ];

    return new Response(csvLines.join("\r\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="csuite-registrations.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
