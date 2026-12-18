"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { getClientAuth, isClientFirebaseConfigured } from "@/lib/firebase-client";

type Tab = "payments" | "participants" | "teams" | "config" | "logs";

interface DashboardMetrics {
  totalParticipants: number;
  approvedRegistrations: number;
  pendingVerifications: number;
  rejectedPayments: number;
  resubmissionRequired: number;
  pendingPayment: number;
  totalTeams: number;
  incompleteTeams: number;
  confirmedTeams: number;
  totalVerifiedRevenue: number;
}

interface AdminPaymentRow {
  paymentId: string;
  registrationId: string;
  fullName: string;
  rollNumber: string;
  branch: string;
  collegeName: string;
  phoneNumber: string;
  email: string;
  teamCode: string;
  teamName: string;
  amount: number;
  transactionReference: string;
  hasScreenshot: boolean;
  paymentStatus: string;
  submittedAt: string | null;
  rejectionReason: string | null;
}

interface AdminParticipantRow {
  participantId: string;
  registrationId: string;
  fullName: string;
  rollNumber: string;
  branch: string;
  collegeName: string;
  phoneNumber: string;
  email: string;
  teamId: string;
  teamName: string;
  isTeamLeader: boolean;
  registrationStatus: string;
  paymentStatus: string;
  transactionReference: string;
  createdAt: string | null;
}

interface AdminTeamRow {
  teamId: string;
  teamName: string;
  teamCode: string;
  memberCount: number;
  maximumMembers: number;
  teamStatus: string;
  approvedCount: number;
  hasUnverifiedPayments: boolean;
  members: {
    participantId: string;
    registrationId: string;
    fullName: string;
    rollNumber: string;
    branch: string;
    collegeName: string;
    isTeamLeader: boolean;
    registrationStatus: string;
  }[];
}

interface AuditLogRow {
  id: string;
  adminUid: string;
  action: string;
  recordId: string;
  previousStatus: string;
  newStatus: string;
  reason: string;
  timestamp: string | null;
}

interface ConfigState {
  eventName: string;
  eventDate: string;
  venue: string;
  registrationFee: number;
  registrationDeadline: string;
  upiId: string;
  upiRecipientName: string;
  upiQrImage: string;
  paymentInstructions: string[];
  registrationEnabled: boolean;
  upiConfigured?: boolean;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<Tab>("payments");
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [participants, setParticipants] = useState<AdminParticipantRow[]>([]);
  const [teams, setTeams] = useState<AdminTeamRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [config, setConfig] = useState<ConfigState | null>(null);
  const [instructionsText, setInstructionsText] = useState("");

  const [payFilter, setPayFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [partStatusFilter, setPartStatusFilter] = useState("All");
  const [partBranchFilter, setPartBranchFilter] = useState("");
  const [teamFilter, setTeamFilter] = useState("all");

  const [selectedParticipant, setSelectedParticipant] = useState<AdminParticipantRow | null>(null);
  const [screenshotModal, setScreenshotModal] = useState<{
    payment: AdminPaymentRow;
    blobUrl: string;
  } | null>(null);
  const [decisionReason, setDecisionReason] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  const getToken = useCallback(async () => {
    if (!user) throw new Error("Not signed in");
    return user.getIdToken();
  }, [user]);

  const loadAll = useCallback(
    async (currentUser: User) => {
      try {
        const tok = await currentUser.getIdToken();
        const headers = { Authorization: `Bearer ${tok}` };

        const dashRes = await fetch("/api/admin/dashboard", { headers });
        if (!dashRes.ok) {
          const err = await dashRes.json().catch(() => ({}));
          setAuthError(err.error || "Unauthorised admin access.");
          return;
        }
        const dash = await dashRes.json();
        setMetrics(dash.metrics);
        setAuditLogs(dash.auditLogs ?? []);
        setConfig(dash.eventConfig);
        setInstructionsText((dash.eventConfig?.paymentInstructions ?? []).join("\n"));

        const [payRes, partRes, teamRes] = await Promise.all([
          fetch("/api/admin/payments", { headers }),
          fetch("/api/admin/participants", { headers }),
          fetch("/api/admin/teams", { headers }),
        ]);

        if (payRes.ok) setPayments((await payRes.json()).payments ?? []);
        if (partRes.ok) setParticipants((await partRes.json()).participants ?? []);
        if (teamRes.ok) setTeams((await teamRes.json()).teams ?? []);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : "Failed to load dashboard.");
      }
    },
    [],
  );

  useEffect(() => {
    if (!isClientFirebaseConfigured()) {
      setAuthError("Firebase Web SDK is not configured. Add NEXT_PUBLIC_FIREBASE_* env vars.");
      setAuthReady(true);
      return;
    }

    const auth = getClientAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setAuthReady(true);
      if (!u) {
        router.replace("/admin/login");
        return;
      }
      setUser(u);
      void loadAll(u);
    });
    return () => unsub();
  }, [loadAll, router]);

  const openScreenshot = async (payment: AdminPaymentRow) => {
    if (!payment.hasScreenshot) {
      setActionMessage("No screenshot uploaded for this registration yet.");
      return;
    }
    try {
      const tok = await getToken();
      const res = await fetch(
        `/api/admin/payments/screenshot?paymentId=${encodeURIComponent(payment.paymentId)}`,
        { headers: { Authorization: `Bearer ${tok}` } },
      );
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setActionMessage(j.error || "Could not load private screenshot.");
        return;
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      setDecisionReason("");
      setScreenshotModal({ payment, blobUrl });
    } catch {
      setActionMessage("Failed to fetch screenshot.");
    }
  };

  const closeScreenshotModal = () => {
    if (screenshotModal?.blobUrl) URL.revokeObjectURL(screenshotModal.blobUrl);
    setScreenshotModal(null);
    setDecisionReason("");
  };

  const handlePaymentDecision = async (
    endpoint: "/api/admin/payments/approve" | "/api/admin/payments/reject" | "/api/admin/payments/resubmit",
    paymentId: string,
    requiresReason: boolean,
  ) => {
    if (requiresReason && decisionReason.trim().length < 3) {
      setActionMessage("Enter a clear reason (at least 3 characters) before submitting.");
      return;
    }
    setActionBusy(true);
    setActionMessage("");
    try {
      const tok = await getToken();
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tok}`,
        },
        body: JSON.stringify(
          requiresReason ? { paymentId, reason: decisionReason.trim() } : { paymentId },
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionMessage(data.error || "Action failed.");
      } else {
        setActionMessage(`${data.registrationId} updated to ${data.newStatus}.`);
        closeScreenshotModal();
        if (user) await loadAll(user);
      }
    } catch {
      setActionMessage("Network error while updating payment.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleSaveConfig = async () => {
    if (!config) return;
    setActionBusy(true);
    setActionMessage("");
    try {
      const tok = await getToken();
      const payload = {
        ...config,
        paymentInstructions: instructionsText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tok}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionMessage(data.error || "Failed to save settings.");
      } else {
        setConfig(data);
        setActionMessage("UPI & event configuration saved and QR regenerated.");
        if (user) await loadAll(user);
      }
    } catch {
      setActionMessage("Error saving configuration.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleDownloadExport = async (format: "csv" | "xlsx") => {
    try {
      const tok = await getToken();
      const res = await fetch(`/api/admin/exports?format=${format}`, {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (!res.ok) {
        setActionMessage("Export failed.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `csuite-registrations.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setActionMessage("Export failed.");
    }
  };

  const handleSignOut = async () => {
    await signOut(getClientAuth());
    router.push("/admin/login");
  };

  if (!authReady) {
    return (
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-28">
        <div className="liquid-card rounded-3xl p-8 text-center">Checking admin session…</div>
      </main>
    );
  }

  if (authError) {
    return (
      <main className="mx-auto max-w-lg px-6 pb-20 pt-32">
        <div className="liquid-card space-y-4 rounded-3xl p-8">
          <h1 className="text-2xl font-bold text-red">Admin Access Unavailable</h1>
          <p className="text-sm">{authError}</p>
          <button
            type="button"
            onClick={() => router.push("/admin/login")}
            className="btn btn-solid text-sm"
          >
            Go to Admin Login
          </button>
        </div>
      </main>
    );
  }

  const filteredPayments = payments.filter((p) => {
    if (payFilter !== "All" && p.paymentStatus !== payFilter) return false;
    if (searchQuery) {
      const hay = `${p.registrationId} ${p.fullName} ${p.transactionReference} ${p.collegeName} ${p.teamName} ${p.teamCode}`.toLowerCase();
      if (!hay.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  const filteredParticipants = participants.filter((p) => {
    if (partStatusFilter !== "All" && p.registrationStatus !== partStatusFilter) return false;
    if (partBranchFilter && !p.branch.toLowerCase().includes(partBranchFilter.toLowerCase())) {
      return false;
    }
    if (searchQuery) {
      const hay = `${p.registrationId} ${p.fullName} ${p.rollNumber} ${p.collegeName} ${p.email} ${p.phoneNumber} ${p.teamName} ${p.teamId}`.toLowerCase();
      if (!hay.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  const filteredTeams = teams.filter((t) => {
    if (teamFilter === "incomplete" && t.memberCount >= 4) return false;
    if (teamFilter === "unverified" && !t.hasUnverifiedPayments) return false;
    if (teamFilter === "confirmed" && t.teamStatus !== "Confirmed") return false;
    if (searchQuery) {
      const hay = `${t.teamName} ${t.teamCode}`.toLowerCase();
      if (!hay.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <main className="mx-auto max-w-7xl px-6 pb-20 pt-28">
      <div className="liquid-card rounded-3xl p-6 sm:p-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5 dark:border-white/10">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
              GWD | VJIT Organiser Console
            </p>
            <h1 className="mt-1 text-3xl font-bold">The C-Suite Admin Dashboard</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadExport("csv")}
              className="rounded-full border border-line px-4 py-2 text-xs font-semibold hover:border-ink dark:border-white/20"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadExport("xlsx")}
              className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white dark:bg-red"
            >
              Export XLSX
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full border border-red px-4 py-2 text-xs font-semibold text-red"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Metrics Grid */}
        {metrics && (
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {[
              ["Total Participants", metrics.totalParticipants],
              ["Approved", metrics.approvedRegistrations],
              ["Pending Review", metrics.pendingVerifications],
              ["Rejected", metrics.rejectedPayments],
              ["Total Teams", metrics.totalTeams],
              ["Incomplete Teams", metrics.incompleteTeams],
              ["Verified Revenue", `₹${metrics.totalVerifiedRevenue}`],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-2xl bg-mist p-4 dark:bg-white/5">
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted dark:text-zinc-400">
                  {label}
                </dt>
                <dd className="mt-1 text-2xl font-bold text-red">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {actionMessage && (
          <div className="mt-4 rounded-xl bg-cobalt/10 px-4 py-2.5 text-xs font-semibold text-cobalt dark:bg-red/20 dark:text-white">
            {actionMessage}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 dark:border-white/10">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["payments", "Payments Review"],
                ["participants", "Participants"],
                ["teams", "Teams"],
                ["config", "UPI & Event Config"],
                ["logs", "Audit Logs"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  tab === key
                    ? "bg-red text-white"
                    : "bg-mist text-ink hover:bg-line dark:bg-white/10 dark:text-zinc-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, roll, college, UTR, team…"
            className="w-full rounded-full border border-line bg-white px-4 py-2 text-xs sm:w-72 dark:border-white/15 dark:bg-white/5"
          />
        </div>

        {/* Payments Review Tab */}
        {tab === "payments" && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                "All",
                "Pending Verification",
                "Pending Payment",
                "Approved",
                "Resubmission Required",
                "Rejected",
              ].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPayFilter(st)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    payFilter === st
                      ? "bg-ink text-white dark:bg-white dark:text-ink"
                      : "bg-mist text-muted dark:bg-white/5 dark:text-zinc-400"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-muted dark:border-white/10 dark:text-zinc-400">
                    <th className="py-2 pr-3">Reg ID</th>
                    <th className="py-2 pr-3">Participant</th>
                    <th className="py-2 pr-3">Team</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 pr-3">UTR</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line dark:divide-white/10">
                  {filteredPayments.map((p) => (
                    <tr key={p.paymentId}>
                      <td className="py-3 pr-3 font-mono font-bold">{p.registrationId}</td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{p.fullName}</p>
                        <p className="text-[11px] text-muted dark:text-zinc-400">{p.collegeName}</p>
                      </td>
                      <td className="py-3 pr-3">
                        {p.teamName} ({p.teamCode})
                      </td>
                      <td className="py-3 pr-3 font-semibold">₹{p.amount}</td>
                      <td className="py-3 pr-3 font-mono">{p.transactionReference || "—"}</td>
                      <td className="py-3 pr-3 font-semibold">{p.paymentStatus}</td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {p.hasScreenshot && (
                            <button
                              type="button"
                              onClick={() => void openScreenshot(p)}
                              className="rounded-lg bg-ink px-2.5 py-1 font-semibold text-white dark:bg-cobalt"
                            >
                              Inspect Proof
                            </button>
                          )}
                          {p.paymentStatus !== "Approved" && (
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() =>
                                void handlePaymentDecision(
                                  "/api/admin/payments/approve",
                                  p.paymentId,
                                  false,
                                )
                              }
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredPayments.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted">
                        No payment records match the current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Participants Tab */}
        {tab === "participants" && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-3">
              <select
                value={partStatusFilter}
                onChange={(e) => setPartStatusFilter(e.target.value)}
                className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-white/5"
              >
                {[
                  "All",
                  "Pending Payment",
                  "Pending Verification",
                  "Approved",
                  "Rejected",
                  "Resubmission Required",
                ].map((s) => (
                  <option key={s} value={s} className="text-ink">
                    Status: {s}
                  </option>
                ))}
              </select>
              <input
                value={partBranchFilter}
                onChange={(e) => setPartBranchFilter(e.target.value)}
                placeholder="Filter by branch…"
                className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs dark:border-white/15 dark:bg-white/5"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-muted dark:border-white/10 dark:text-zinc-400">
                    <th className="py-2 pr-3">Reg ID</th>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Roll &amp; Branch</th>
                    <th className="py-2 pr-3">College</th>
                    <th className="py-2 pr-3">Team</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line dark:divide-white/10">
                  {filteredParticipants.map((p) => (
                    <tr key={p.participantId}>
                      <td className="py-3 pr-3 font-mono font-bold">{p.registrationId}</td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold">{p.fullName}</p>
                        <p className="text-[11px] text-muted dark:text-zinc-400">
                          {p.email} · {p.phoneNumber}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        {p.rollNumber} · {p.branch}
                      </td>
                      <td className="py-3 pr-3">{p.collegeName}</td>
                      <td className="py-3 pr-3">
                        {p.teamName} ({p.teamId}){p.isTeamLeader ? " · Leader" : ""}
                      </td>
                      <td className="py-3 pr-3 font-semibold">{p.registrationStatus}</td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedParticipant(p)}
                          className="rounded-lg bg-mist px-2.5 py-1 font-semibold dark:bg-white/10"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Teams Tab */}
        {tab === "teams" && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                ["all", "All Teams"],
                ["incomplete", "Incomplete (<4)"],
                ["unverified", "Unverified Payments"],
                ["confirmed", "Confirmed (All 4 Approved)"],
              ].map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTeamFilter(k)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    teamFilter === k
                      ? "bg-ink text-white dark:bg-white dark:text-ink"
                      : "bg-mist text-muted dark:bg-white/5 dark:text-zinc-400"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredTeams.map((t) => (
                <div key={t.teamId} className="rounded-2xl border border-line p-4 dark:border-white/15">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold">{t.teamName}</h3>
                      <p className="font-mono text-xs text-muted dark:text-zinc-400">
                        Code: {t.teamCode} · {t.memberCount}/{t.maximumMembers} members
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        t.teamStatus === "Confirmed"
                          ? "bg-emerald-600 text-white"
                          : "bg-mist text-ink dark:bg-white/10 dark:text-white"
                      }`}
                    >
                      {t.teamStatus}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs">
                    {t.members.map((m) => (
                      <li key={m.participantId} className="flex justify-between rounded-lg bg-mist px-3 py-1.5 dark:bg-white/5">
                        <span>
                          <b>{m.fullName}</b> ({m.registrationId}){m.isTeamLeader ? " · Leader" : ""}
                        </span>
                        <span className="font-semibold">{m.registrationStatus}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* UPI & Event Config Tab */}
        {tab === "config" && config && (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold">
                  Official UPI ID / VPA
                  <input
                    value={config.upiId}
                    onChange={(e) => setConfig({ ...config, upiId: e.target.value })}
                    className="field font-mono"
                  />
                </label>
                <label className="block text-xs font-semibold">
                  Recipient Name
                  <input
                    value={config.upiRecipientName}
                    onChange={(e) => setConfig({ ...config, upiRecipientName: e.target.value })}
                    className="field"
                  />
                </label>
                <label className="block text-xs font-semibold">
                  Registration Fee (INR)
                  <input
                    type="number"
                    value={config.registrationFee}
                    onChange={(e) =>
                      setConfig({ ...config, registrationFee: Number(e.target.value) })
                    }
                    className="field"
                  />
                </label>
                <label className="block text-xs font-semibold">
                  Event Name
                  <input
                    value={config.eventName}
                    onChange={(e) => setConfig({ ...config, eventName: e.target.value })}
                    className="field"
                  />
                </label>
                <label className="block text-xs font-semibold">
                  Event Dates
                  <input
                    value={config.eventDate}
                    onChange={(e) => setConfig({ ...config, eventDate: e.target.value })}
                    className="field"
                  />
                </label>
                <label className="block text-xs font-semibold">
                  Venue
                  <input
                    value={config.venue}
                    onChange={(e) => setConfig({ ...config, venue: e.target.value })}
                    className="field"
                  />
                </label>
              </div>
              <label className="block text-xs font-semibold">
                Payment Instructions (one step per line)
                <textarea
                  rows={5}
                  value={instructionsText}
                  onChange={(e) => setInstructionsText(e.target.value)}
                  className="field text-xs"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={config.registrationEnabled}
                  onChange={(e) =>
                    setConfig({ ...config, registrationEnabled: e.target.checked })
                  }
                />
                Registration Enabled
              </label>
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleSaveConfig}
                className="btn btn-solid text-sm"
              >
                {actionBusy ? "Saving…" : "Save Config & Regenerate QR"}
              </button>
            </div>

            <div className="rounded-2xl bg-mist p-6 text-center dark:bg-white/5">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
                QR Preview
              </p>
              {config.upiQrImage ? (
                <img
                  src={config.upiQrImage}
                  alt="Official UPI QR preview"
                  className="mx-auto mt-4 h-52 w-52 rounded-xl bg-white p-2"
                />
              ) : (
                <p className="mt-8 text-xs text-muted dark:text-zinc-400">
                  Set an official UPI ID (not YOUR_OFFICIAL_UPI_ID) and save to generate the live
                  UPI QR image.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Audit Logs Tab */}
        {tab === "logs" && (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line text-muted dark:border-white/10 dark:text-zinc-400">
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2 pr-3">Record</th>
                  <th className="py-2 pr-3">Transition</th>
                  <th className="py-2 pr-3">Reason</th>
                  <th className="py-2">Admin UID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line dark:divide-white/10">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-3 font-mono font-bold">{log.action}</td>
                    <td className="py-2.5 pr-3 font-mono">{log.recordId}</td>
                    <td className="py-2.5 pr-3">
                      {log.previousStatus} → <b>{log.newStatus}</b>
                    </td>
                    <td className="py-2.5 pr-3">{log.reason || "—"}</td>
                    <td className="py-2.5 font-mono text-[11px]">{log.adminUid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Private Screenshot Review Modal */}
      {screenshotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="liquid-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6">
            <div className="flex items-center justify-between border-b border-line pb-3 dark:border-white/10">
              <div>
                <h2 className="text-xl font-bold">{screenshotModal.payment.fullName}</h2>
                <p className="font-mono text-xs text-muted dark:text-zinc-400">
                  {screenshotModal.payment.registrationId} · UTR:{" "}
                  {screenshotModal.payment.transactionReference}
                </p>
              </div>
              <button
                type="button"
                onClick={closeScreenshotModal}
                className="rounded-full px-3 py-1 text-xs font-bold underline"
              >
                Close
              </button>
            </div>

            <img
              src={screenshotModal.blobUrl}
              alt="Payment proof"
              className="mt-4 max-h-80 w-full rounded-2xl bg-black/10 object-contain"
            />

            <label className="mt-4 block text-xs font-semibold">
              Reason (required for Reject or Resubmission Request)
              <input
                value={decisionReason}
                onChange={(e) => setDecisionReason(e.target.value)}
                placeholder="e.g. UTR not found in bank statement / screenshot cropped"
                className="field"
              />
            </label>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() =>
                  void handlePaymentDecision(
                    "/api/admin/payments/approve",
                    screenshotModal.payment.paymentId,
                    false,
                  )
                }
                className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
              >
                Approve Payment
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() =>
                  void handlePaymentDecision(
                    "/api/admin/payments/resubmit",
                    screenshotModal.payment.paymentId,
                    true,
                  )
                }
                className="rounded-full bg-amber-600 px-4 py-2 text-xs font-bold text-white"
              >
                Request Resubmission
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() =>
                  void handlePaymentDecision(
                    "/api/admin/payments/reject",
                    screenshotModal.payment.paymentId,
                    true,
                  )
                }
                className="rounded-full bg-red px-4 py-2 text-xs font-bold text-white"
              >
                Reject Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Participant Detail Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="liquid-card w-full max-w-md rounded-3xl p-6">
            <div className="flex items-center justify-between border-b border-line pb-3 dark:border-white/10">
              <h2 className="text-xl font-bold">{selectedParticipant.fullName}</h2>
              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                className="text-xs font-bold underline"
              >
                Close
              </button>
            </div>
            <dl className="mt-4 space-y-2 text-xs">
              <p><b>Registration ID:</b> {selectedParticipant.registrationId}</p>
              <p><b>Roll Number:</b> {selectedParticipant.rollNumber}</p>
              <p><b>Branch:</b> {selectedParticipant.branch}</p>
              <p><b>College:</b> {selectedParticipant.collegeName}</p>
              <p><b>Phone:</b> {selectedParticipant.phoneNumber}</p>
              <p><b>Email:</b> {selectedParticipant.email}</p>
              <p><b>Team:</b> {selectedParticipant.teamName} ({selectedParticipant.teamId})</p>
              <p><b>Status:</b> {selectedParticipant.registrationStatus}</p>
              <p><b>UTR:</b> {selectedParticipant.transactionReference || "—"}</p>
            </dl>
          </div>
        </div>
      )}
    </main>
  );
}
