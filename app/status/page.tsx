"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import type { SafeParticipantStatusView } from "@/lib/participant-lookup";

interface StatusFormValues {
  registrationId: string;
  token: string;
}

export default function StatusPage() {
  const [record, setRecord] = useState<SafeParticipantStatusView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<StatusFormValues>({
    defaultValues: { registrationId: "", token: "" },
  });

  const verifyStatus = useCallback(async (values: StatusFormValues) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/status/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setRecord(null);
        setError(data.error || "Could not verify tracking credentials.");
      } else {
        setRecord(data);
        try {
          sessionStorage.setItem(
            "csuite_session",
            JSON.stringify({
              registrationId: data.registrationId,
              token: values.token,
              teamCode: data.teamCode,
              teamName: data.teamName,
              fullName: data.fullName,
              isTeamLeader: data.isTeamLeader,
            }),
          );
        } catch {
          // Ignore storage error
        }
      }
    } catch {
      setError("Network error while fetching status.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("csuite_session");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.registrationId && parsed.token) {
          setValue("registrationId", parsed.registrationId);
          setValue("token", parsed.token);
          void verifyStatus({ registrationId: parsed.registrationId, token: parsed.token });
        }
      }
    } catch {
      // Ignore storage error
    }
  }, [setValue, verifyStatus]);

  const statusTone = (status: string) => {
    if (status === "Approved") return "bg-emerald-600 text-white";
    if (status === "Rejected") return "bg-red text-white";
    if (status === "Resubmission Required") return "bg-amber-600 text-white";
    if (status === "Pending Verification") return "bg-cobalt text-white";
    return "bg-ink text-white";
  };

  return (
    <main className="mx-auto max-w-2xl px-6 pb-20 pt-28">
      <div className="liquid-card rounded-3xl p-6 sm:p-8">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
          Private Participant Status
        </p>
        <h1 className="mt-1 text-3xl font-bold">Track your registration</h1>
        <p className="mt-2 text-sm text-muted dark:text-zinc-300">
          Enter your Registration ID and private tracking token. Only you can view your record.
        </p>

        <form onSubmit={handleSubmit(verifyStatus)} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Registration ID
            <input
              {...register("registrationId", { required: "Registration ID is required." })}
              placeholder="CSUITE-2027-0001"
              className="field font-mono uppercase"
            />
            {errors.registrationId && (
              <span className="mt-1 block text-xs text-red">{errors.registrationId.message}</span>
            )}
          </label>

          <label className="block text-sm font-medium">
            Private Tracking Token
            <input
              {...register("token", { required: "Tracking token is required." })}
              placeholder="64-character token"
              className="field font-mono text-xs"
            />
            {errors.token && (
              <span className="mt-1 block text-xs text-red">{errors.token.message}</span>
            )}
          </label>

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
            {error ? (
              <p role="alert" className="text-xs font-semibold text-red">
                {error}
              </p>
            ) : (
              <span className="text-xs text-muted dark:text-zinc-400">
                Tokens are never logged or exposed publicly.
              </span>
            )}
            <button type="submit" disabled={loading} className="btn btn-solid text-sm">
              {loading ? "Checking…" : "Check Status"}
            </button>
          </div>
        </form>

        {record && (
          <div className="mt-8 border-t border-line pt-6 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold">{record.fullName}</h2>
                <p className="font-mono text-xs text-muted dark:text-zinc-400">
                  {record.registrationId}
                </p>
              </div>
              <span className={`rounded-full px-4 py-1.5 text-xs font-bold ${statusTone(record.paymentStatus)}`}>
                {record.paymentStatus}
              </span>
            </div>

            <dl className="mt-5 grid gap-3 rounded-2xl bg-mist p-5 text-sm sm:grid-cols-2 dark:bg-white/5">
              <div>
                <dt className="text-xs text-muted dark:text-zinc-400">Team</dt>
                <dd className="font-semibold">
                  {record.teamName} ({record.teamCode})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted dark:text-zinc-400">College</dt>
                <dd className="font-semibold">{record.collegeName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted dark:text-zinc-400">Registration Status</dt>
                <dd className="font-semibold">{record.registrationStatus}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted dark:text-zinc-400">Payment Status</dt>
                <dd className="font-semibold">{record.paymentStatus}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted dark:text-zinc-400">Transaction Reference (UTR)</dt>
                <dd className="font-mono font-semibold">
                  {record.transactionReference || "Not submitted yet"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted dark:text-zinc-400">Submission Date</dt>
                <dd className="font-semibold">
                  {record.submittedAt
                    ? new Date(record.submittedAt).toLocaleString()
                    : "Pending upload"}
                </dd>
              </div>
              {record.rejectionReason && (
                <div className="sm:col-span-2 border-t border-line pt-3 dark:border-white/10">
                  <dt className="text-xs font-bold text-red">Admin Remarks</dt>
                  <dd className="mt-1 font-medium">{record.rejectionReason}</dd>
                </div>
              )}
            </dl>

            {(record.paymentStatus === "Resubmission Required" ||
              record.paymentStatus === "Pending Payment") && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted dark:text-zinc-300">
                  {record.paymentStatus === "Resubmission Required"
                    ? "Your previous payment proof needs correction. Please resubmit."
                    : "Complete your ₹299 UPI payment and upload your screenshot."}
                </p>
                <Link href="/payment" className="btn btn-solid text-sm">
                  {record.paymentStatus === "Resubmission Required"
                    ? "Resubmit Payment Proof →"
                    : "Go to Payment Portal →"}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
