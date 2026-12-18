"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { personalInfoSchema, teamCodeSchema } from "@/lib/validation";

const step1Fields = [
  { name: "fullName", label: "Full Name", type: "text", placeholder: "As it should appear on certificates" },
  { name: "rollNumber", label: "Roll Number", type: "text", placeholder: "e.g. 23911A0501" },
  { name: "branch", label: "Branch / Department", type: "text", placeholder: "e.g. CSE (AI & ML)" },
  { name: "collegeName", label: "College Name", type: "text", placeholder: "e.g. Vidya Jyothi Institute of Technology" },
  { name: "phoneNumber", label: "Phone Number (India)", type: "tel", placeholder: "10-digit mobile number" },
  { name: "email", label: "Email Address", type: "email", placeholder: "you@college.edu" },
] as const;

type Step1Values = z.infer<typeof personalInfoSchema>;

interface TeamPreview {
  valid: boolean;
  teamCode: string;
  teamName: string;
  memberCount: number;
  maximumMembers: number;
  availableSlots: number;
  canJoin: boolean;
}

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mode, setMode] = useState<"create" | "join">("create");
  const [teamInput, setTeamInput] = useState("");
  const [teamError, setTeamError] = useState("");
  const [teamPreview, setTeamPreview] = useState<TeamPreview | null>(null);
  const [validatingCode, setValidatingCode] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<Step1Values>({
    resolver: zodResolver(personalInfoSchema),
    mode: "onBlur",
    defaultValues: {
      fullName: "",
      rollNumber: "",
      branch: "",
      collegeName: "",
      phoneNumber: "",
      email: "",
    },
  });

  const handleNextFromStep1 = async () => {
    const valid = await trigger();
    if (valid) setStep(2);
  };

  const handleValidateJoinCode = async () => {
    setTeamError("");
    setTeamPreview(null);
    const parsed = teamCodeSchema.safeParse(teamInput);
    if (!parsed.success) {
      setTeamError(parsed.error.issues[0]?.message || "Enter an 8-character team code.");
      return;
    }

    setValidatingCode(true);
    try {
      const res = await fetch(`/api/teams/validate/${parsed.data}`);
      const data = await res.json();
      if (!res.ok) {
        setTeamError(data.error || "Team code not found.");
      } else {
        setTeamPreview(data);
        if (!data.canJoin) {
          setTeamError("This team is already full (4 of 4 members).");
        }
      }
    } catch {
      setTeamError("Unable to validate team code. Check your connection.");
    } finally {
      setValidatingCode(false);
    }
  };

  const handleNextFromStep2 = async () => {
    setTeamError("");
    const trimmed = teamInput.trim();
    if (mode === "create") {
      if (trimmed.length < 2 || trimmed.length > 80) {
        setTeamError("Enter a team name between 2 and 80 characters.");
        return;
      }
      setStep(3);
      return;
    }

    const parsed = teamCodeSchema.safeParse(trimmed);
    if (!parsed.success) {
      setTeamError(parsed.error.issues[0]?.message || "Enter a valid 8-character team code.");
      return;
    }

    if (!teamPreview || teamPreview.teamCode !== parsed.data) {
      await handleValidateJoinCode();
      return;
    }
    if (!teamPreview.canJoin) {
      setTeamError("This team is already full.");
      return;
    }
    setStep(3);
  };

  const handleFinalSubmit = async () => {
    if (submitting) return;
    setSubmitError("");
    if (!termsAccepted) {
      setSubmitError("Please accept the terms and conditions before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const personal = getValues();
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...personal,
          mode,
          team: mode === "join" ? teamInput.trim().toUpperCase() : teamInput.trim(),
          terms: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Registration failed. Please check your details.");
        setSubmitting(false);
        return;
      }

      try {
        sessionStorage.setItem(
          "csuite_session",
          JSON.stringify({
            registrationId: data.registrationId,
            token: data.token,
            teamCode: data.teamCode,
            teamName: data.teamName,
            fullName: personal.fullName,
            isTeamLeader: data.isTeamLeader,
          }),
        );
      } catch {
        // Ignore storage errors
      }

      router.push("/payment");
    } catch {
      setSubmitError("Network error while submitting registration. Please try again.");
      setSubmitting(false);
    }
  };

  const values = getValues();

  return (
    <main className="mx-auto max-w-2xl px-6 pb-20 pt-28">
      <div className="liquid-card rounded-3xl p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5 dark:border-white/10">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
              The C-Suite · Individual Registration
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">Register for The C-Suite</h1>
          </div>
          <span className="rounded-full bg-red px-3.5 py-1 text-xs font-bold text-white">
            Fee: ₹299
          </span>
        </div>

        {/* 3-step indicator */}
        <div className="mt-5 grid grid-cols-3 gap-2 text-xs font-semibold">
          {[
            [1, "1. Personal Info"],
            [2, "2. Team Selection"],
            [3, "3. Review & Submit"],
          ].map(([num, label]) => (
            <div
              key={num}
              className={`border-t-2 pt-2 ${
                step >= Number(num)
                  ? "border-red text-ink dark:text-white"
                  : "border-line text-muted dark:border-white/15 dark:text-zinc-400"
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {step1Fields.map((f) => {
                const err = errors[f.name]?.message;
                return (
                  <label key={f.name} className="block text-sm font-medium sm:last:col-span-2 sm:first:col-span-2">
                    {f.label}
                    <input
                      {...register(f.name)}
                      type={f.type}
                      placeholder={f.placeholder}
                      className="field"
                    />
                    {err && <span className="mt-1 block text-xs font-semibold text-red">{err}</span>}
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <Link href="/status" className="text-xs font-semibold underline">
                Already registered? Track status
              </Link>
              <button type="button" onClick={handleNextFromStep1} className="btn btn-solid text-sm">
                Continue to Team Selection →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode("create");
                  setTeamError("");
                  setTeamPreview(null);
                }}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  mode === "create"
                    ? "border-red bg-red text-white shadow-md"
                    : "border-line bg-mist text-ink dark:border-white/15 dark:bg-white/5 dark:text-zinc-200"
                }`}
              >
                <p className="text-sm font-bold">Option A: Create a Team</p>
                <p className={`mt-1 text-xs ${mode === "create" ? "text-white/85" : "text-muted dark:text-zinc-400"}`}>
                  Become team leader and get an 8-character code to invite 3 teammates.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("join");
                  setTeamError("");
                }}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  mode === "join"
                    ? "border-red bg-red text-white shadow-md"
                    : "border-line bg-mist text-ink dark:border-white/15 dark:bg-white/5 dark:text-zinc-200"
                }`}
              >
                <p className="text-sm font-bold">Option B: Join Existing Team</p>
                <p className={`mt-1 text-xs ${mode === "join" ? "text-white/85" : "text-muted dark:text-zinc-400"}`}>
                  Enter the team code shared by your team leader (max 4 per team).
                </p>
              </button>
            </div>

            {mode === "create" ? (
              <label className="block text-sm font-medium">
                Team / Company Name
                <input
                  value={teamInput}
                  onChange={(e) => setTeamInput(e.target.value)}
                  placeholder="e.g. Apex Dynamics"
                  className="field"
                />
                <span className="mt-1 block text-xs text-muted dark:text-zinc-400">
                  A unique 8-character team code will be generated upon submission.
                </span>
              </label>
            ) : (
              <div className="space-y-3">
                <label className="block text-sm font-medium">
                  8-Character Team Code
                  <div className="mt-1.5 flex gap-2">
                    <input
                      value={teamInput}
                      onChange={(e) => {
                        setTeamInput(e.target.value.toUpperCase());
                        setTeamPreview(null);
                      }}
                      placeholder="e.g. A1B2C3D4"
                      className="field !mt-0 font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleValidateJoinCode}
                      disabled={validatingCode}
                      className="rounded-xl bg-ink px-4 text-xs font-semibold text-white hover:bg-cobalt dark:bg-red"
                    >
                      {validatingCode ? "Checking…" : "Validate"}
                    </button>
                  </div>
                </label>

                {teamPreview && (
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
                    <p className="font-bold">Team: {teamPreview.teamName}</p>
                    <p className="mt-0.5 text-xs">
                      Code: <span className="font-mono font-bold">{teamPreview.teamCode}</span> ·{" "}
                      {teamPreview.availableSlots} of {teamPreview.maximumMembers} slots available
                    </p>
                  </div>
                )}
              </div>
            )}

            {teamError && (
              <p role="alert" className="text-xs font-semibold text-red">
                {teamError}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-sm font-semibold underline"
              >
                ← Back
              </button>
              <button type="button" onClick={handleNextFromStep2} className="btn btn-solid text-sm">
                Review Summary →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-mist p-5 text-sm dark:bg-white/5">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
                Registration Summary
              </p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted dark:text-zinc-400">Participant</dt>
                  <dd className="font-semibold">{values.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted dark:text-zinc-400">Roll Number</dt>
                  <dd className="font-semibold">{values.rollNumber}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted dark:text-zinc-400">Branch</dt>
                  <dd className="font-semibold">{values.branch}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted dark:text-zinc-400">College</dt>
                  <dd className="font-semibold">{values.collegeName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted dark:text-zinc-400">Phone / Email</dt>
                  <dd className="font-semibold">
                    {values.phoneNumber} · {values.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted dark:text-zinc-400">Team &amp; Role</dt>
                  <dd className="font-semibold">
                    {mode === "create"
                      ? `${teamInput.trim()} (Team Leader · code generated on submit)`
                      : `${teamPreview?.teamName ?? teamInput.toUpperCase()} (${teamInput.toUpperCase()} · Member)`}
                  </dd>
                </div>
                <div className="sm:col-span-2 border-t border-line pt-2 dark:border-white/10">
                  <dt className="text-xs text-muted dark:text-zinc-400">Registration Fee</dt>
                  <dd className="text-lg font-bold text-red">₹299 (Pay via UPI on next step)</dd>
                </div>
              </dl>
            </div>

            <label className="flex items-start gap-2.5 text-xs">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm my registration details are accurate and accept The C-Suite event terms and
                conditions. Each teammate registers and pays ₹299 individually.
              </span>
            </label>

            {submitError && (
              <p role="alert" className="text-xs font-semibold text-red">
                {submitError}
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-sm font-semibold underline"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="btn btn-solid text-sm"
              >
                {submitting ? "Creating Registration…" : "Submit & Proceed to Payment →"}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
