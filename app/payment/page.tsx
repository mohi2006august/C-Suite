"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { MAX_SCREENSHOT_BYTES, utrSchema } from "@/lib/validation";
import type { SafeParticipantStatusView } from "@/lib/participant-lookup";

interface PaymentConfigResponse {
  eventName: string;
  registrationFee: number;
  upiId: string;
  upiRecipientName: string;
  paymentInstructions: string[];
  upiConfigured: boolean;
}

interface QrResponse {
  configured: boolean;
  placeholder: boolean;
  upiId: string;
  upiRecipientName: string;
  amount: number;
  registrationId: string;
  upiUri: string | null;
  qrDataUrl: string | null;
  message?: string;
}

export default function PaymentPage() {
  const [regId, setRegId] = useState("");
  const [token, setToken] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [loading, setLoading] = useState(true);
  const [participant, setParticipant] = useState<SafeParticipantStatusView | null>(null);
  const [config, setConfig] = useState<PaymentConfigResponse | null>(null);
  const [qr, setQr] = useState<QrResponse | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [fileError, setFileError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ transactionReference: string }>({
    defaultValues: { transactionReference: "" },
  });

  const loadRegistration = useCallback(async (id: string, tok: string) => {
    setLoading(true);
    setLookupError("");
    try {
      const [cfgRes, statusRes, qrRes] = await Promise.all([
        fetch("/api/payment/config"),
        fetch(`/api/payment/status?registrationId=${encodeURIComponent(id)}`, {
          headers: { "x-tracking-token": tok },
        }),
        fetch(`/api/payment/qr?registrationId=${encodeURIComponent(id)}`),
      ]);

      if (cfgRes.ok) setConfig(await cfgRes.json());
      if (qrRes.ok) setQr(await qrRes.json());

      const statusData = await statusRes.json();
      if (!statusRes.ok) {
        setLookupError(statusData.error || "Unable to verify registration access.");
        setParticipant(null);
      } else {
        setParticipant(statusData);
        try {
          sessionStorage.setItem(
            "csuite_session",
            JSON.stringify({
              registrationId: statusData.registrationId,
              token: tok,
              teamCode: statusData.teamCode,
              teamName: statusData.teamName,
              fullName: statusData.fullName,
              isTeamLeader: statusData.isTeamLeader,
            }),
          );
        } catch {
          // Ignore storage errors
        }
      }
    } catch {
      setLookupError("Could not load payment details. Check your network.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let savedId = "";
    let savedToken = "";
    try {
      const raw = sessionStorage.getItem("csuite_session");
      if (raw) {
        const parsed = JSON.parse(raw);
        savedId = parsed.registrationId ?? "";
        savedToken = parsed.token ?? "";
      }
    } catch {
      // Ignore storage errors
    }

    if (savedId && savedToken) {
      setRegId(savedId);
      setToken(savedToken);
      void loadRegistration(savedId, savedToken);
    } else {
      fetch("/api/payment/config")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setConfig(d))
        .finally(() => setLoading(false));
    }
  }, [loadRegistration]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError("");
    const selected = e.target.files?.[0];
    if (!selected) return;

    const validMime =
      selected.type === "image/jpeg" ||
      selected.type === "image/jpg" ||
      selected.type === "image/png";
    const lower = selected.name.toLowerCase();
    const validExt = lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png");

    if (!validMime || !validExt) {
      setFileError("Only JPG, JPEG, and PNG screenshots are accepted.");
      return;
    }
    if (selected.size > MAX_SCREENSHOT_BYTES) {
      setFileError("Screenshot exceeds the 5 MB limit.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const clearScreenshot = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl("");
    setFileError("");
  };

  const copyText = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const onSubmitProof = handleSubmit((data) => {
    if (submitting || !participant) return;
    setSubmitError("");

    const utrParsed = utrSchema.safeParse(data.transactionReference);
    if (!utrParsed.success) {
      setSubmitError(utrParsed.error.issues[0]?.message || "Invalid UTR.");
      return;
    }
    if (!file) {
      setFileError("Please upload your payment screenshot.");
      return;
    }

    setSubmitting(true);
    setUploadProgress(5);

    const formData = new FormData();
    formData.append("registrationId", participant.registrationId);
    formData.append("token", token);
    formData.append("transactionReference", utrParsed.data);
    formData.append("screenshot", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/payment/submit");

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.min(95, Math.round((ev.loaded / ev.total) * 100));
        setUploadProgress(pct);
      }
    };

    xhr.onload = () => {
      setSubmitting(false);
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          setUploadProgress(100);
          setSubmitSuccess(true);
          void loadRegistration(participant.registrationId, token);
        } else {
          setUploadProgress(0);
          setSubmitError(res.error || "Failed to submit payment proof.");
        }
      } catch {
        setUploadProgress(0);
        setSubmitError("Unexpected response from server.");
      }
    };

    xhr.onerror = () => {
      setSubmitting(false);
      setUploadProgress(0);
      setSubmitError("Network error during upload. Please try again.");
    };

    xhr.send(formData);
  });

  return (
    <main className="mx-auto max-w-4xl px-6 pb-20 pt-28">
      {loading ? (
        <div className="liquid-card rounded-3xl p-8 text-center">
          <p className="font-semibold">Loading payment portal…</p>
        </div>
      ) : !participant ? (
        <div className="liquid-card mx-auto max-w-lg rounded-3xl p-6 sm:p-8">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
            Private Payment Access
          </p>
          <h1 className="mt-1 text-3xl font-bold">Load your registration</h1>
          <p className="mt-2 text-sm text-muted dark:text-zinc-300">
            Enter your Registration ID and private tracking token to view your ₹299 UPI QR and
            submit payment proof.
          </p>
          <div className="mt-5 space-y-4">
            <label className="block text-sm font-medium">
              Registration ID
              <input
                value={regId}
                onChange={(e) => setRegId(e.target.value.toUpperCase())}
                placeholder="CSUITE-2027-0001"
                className="field font-mono uppercase"
              />
            </label>
            <label className="block text-sm font-medium">
              Private Tracking Token
              <input
                value={token}
                onChange={(e) => setToken(e.target.value.trim())}
                placeholder="Paste your 64-character token"
                className="field font-mono text-xs"
              />
            </label>
            {lookupError && (
              <p role="alert" className="text-xs font-semibold text-red">
                {lookupError}
              </p>
            )}
            <div className="flex items-center justify-between">
              <Link href="/register" className="text-xs font-semibold underline">
                Need to register first?
              </Link>
              <button
                type="button"
                onClick={() => void loadRegistration(regId, token)}
                className="btn btn-solid text-sm"
              >
                Open Payment Portal
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* Left: Registration Credentials + Official UPI QR */}
          <div className="liquid-card rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-line pb-4 dark:border-white/10">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
                  Step 2 · Official UPI Payment
                </p>
                <h1 className="mt-1 text-2xl font-bold">{participant.fullName}</h1>
              </div>
              <span className="rounded-full bg-red px-3.5 py-1 text-sm font-bold text-white">
                ₹{config?.registrationFee ?? participant.amount}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-mist p-4 text-xs dark:bg-white/5">
              <div>
                <dt className="text-muted dark:text-zinc-400">Registration ID</dt>
                <dd className="font-mono font-bold">{participant.registrationId}</dd>
              </div>
              <div>
                <dt className="text-muted dark:text-zinc-400">Team</dt>
                <dd className="font-bold">
                  {participant.teamName} ({participant.teamCode})
                </dd>
              </div>
              <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 dark:border-white/10">
                <span className="text-muted dark:text-zinc-400">
                  {participant.isTeamLeader
                    ? "Share your team code with 3 teammates:"
                    : "Your private tracking token (save safely):"}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void copyText("team", participant.teamCode)}
                    className="rounded-lg bg-white px-2.5 py-1 font-mono font-bold text-ink shadow-sm dark:bg-white/10 dark:text-white"
                  >
                    {copiedKey === "team" ? "Copied!" : `Copy Code: ${participant.teamCode}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyText("token", token)}
                    className="rounded-lg bg-ink px-2.5 py-1 font-semibold text-white dark:bg-red"
                  >
                    {copiedKey === "token" ? "Token Copied!" : "Copy Tracking Token"}
                  </button>
                </div>
              </div>
            </dl>

            {/* UPI QR Display */}
            <div className="mt-5 rounded-2xl border border-line bg-white p-5 text-center text-ink">
              {qr?.configured && qr.qrDataUrl ? (
                <>
                  <img
                    src={qr.qrDataUrl}
                    alt={`UPI QR for ${participant.registrationId}`}
                    className="mx-auto h-56 w-56 rounded-xl border border-line p-2"
                  />
                  <p className="mt-3 text-sm font-bold">{qr.upiRecipientName}</p>
                  <p className="font-mono text-xs text-muted">{qr.upiId}</p>
                  <p className="mt-1 text-xs font-semibold text-red">
                    Amount: ₹{qr.amount} · Note: {participant.registrationId}
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <a
                      href={`/api/payment/qr?registrationId=${encodeURIComponent(
                        participant.registrationId,
                      )}&format=png`}
                      className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-white"
                    >
                      Download QR PNG
                    </a>
                    {qr.upiUri && (
                      <a
                        href={qr.upiUri}
                        className="rounded-full bg-red px-4 py-1.5 text-xs font-semibold text-white sm:hidden"
                      >
                        Open UPI App
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-2 py-4">
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-amber-700">
                    Official UPI ID Pending
                  </p>
                  <p className="text-sm font-semibold">
                    Configured Placeholder: <span className="font-mono">{config?.upiId ?? "YOUR_OFFICIAL_UPI_ID"}</span>
                  </p>
                  <p className="text-xs text-muted">
                    Recipient: {config?.upiRecipientName ?? "GWD VJIT"} · Amount: ₹
                    {config?.registrationFee ?? 299}
                  </p>
                  <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                    {qr?.message ||
                      "Do not transfer funds until the organising team publishes the official UPI ID in the admin dashboard."}
                  </p>
                </div>
              )}
            </div>

            <ol className="mt-5 space-y-1.5 text-xs text-muted dark:text-zinc-300">
              {(config?.paymentInstructions ?? []).map((stepText, idx) => (
                <li key={idx}>
                  <b>{idx + 1}.</b> {stepText}
                </li>
              ))}
            </ol>
          </div>

          {/* Right: Payment Proof Upload Form */}
          <div className="liquid-card rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-line pb-4 dark:border-white/10">
              <h2 className="text-2xl font-bold">Submit Payment Proof</h2>
              <span className="rounded-full bg-mist px-3 py-1 text-xs font-bold dark:bg-white/10">
                {participant.paymentStatus}
              </span>
            </div>

            {participant.rejectionReason && (
              <div className="mt-4 rounded-2xl border border-red/40 bg-red/10 p-4 text-xs">
                <p className="font-bold text-red">Organiser Note</p>
                <p className="mt-1">{participant.rejectionReason}</p>
              </div>
            )}

            {submitSuccess || !participant.canResubmit ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-mist p-5 dark:bg-white/5">
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
                    {participant.paymentStatus}
                  </p>
                  <p className="mt-2 text-sm">
                    UTR Reference:{" "}
                    <b className="font-mono">{participant.transactionReference || "—"}</b>
                  </p>
                  <p className="mt-1 text-xs text-muted dark:text-zinc-400">
                    Payments are verified manually by the GWD | VJIT organising team. Track live
                    updates anytime on the Status page.
                  </p>
                </div>
                <Link href="/status" className="btn btn-solid text-sm">
                  View Live Tracking Status →
                </Link>
              </div>
            ) : (
              <form onSubmit={onSubmitProof} className="mt-5 space-y-4">
                <label className="block text-sm font-medium">
                  Registration ID
                  <input
                    readOnly
                    value={participant.registrationId}
                    className="field font-mono opacity-80"
                  />
                </label>

                <label className="block text-sm font-medium">
                  UTR / Transaction Reference
                  <input
                    {...register("transactionReference", {
                      required: "UTR / transaction reference is required.",
                    })}
                    placeholder="e.g. 412345678901"
                    className="field font-mono uppercase"
                  />
                  {errors.transactionReference && (
                    <span className="mt-1 block text-xs font-semibold text-red">
                      {errors.transactionReference.message}
                    </span>
                  )}
                </label>

                <div>
                  <p className="text-sm font-medium">Payment Screenshot (JPG, JPEG, PNG · Max 5 MB)</p>
                  {!previewUrl ? (
                    <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-mist p-6 text-center transition-colors hover:border-red dark:border-white/20 dark:bg-white/5">
                      <span className="text-sm font-semibold">Choose payment screenshot</span>
                      <span className="mt-1 text-xs text-muted dark:text-zinc-400">
                        Stored privately for organiser review
                      </span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    <div className="mt-2 space-y-3 rounded-2xl border border-line p-3 dark:border-white/15">
                      <img
                        src={previewUrl}
                        alt="Payment screenshot preview"
                        className="max-h-56 w-full rounded-xl object-contain bg-black/5"
                      />
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-medium">{file?.name}</span>
                        <button
                          type="button"
                          onClick={clearScreenshot}
                          className="font-semibold text-red underline"
                        >
                          Replace screenshot
                        </button>
                      </div>
                    </div>
                  )}
                  {fileError && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-red">
                      {fileError}
                    </p>
                  )}
                </div>

                {submitting && (
                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Uploading proof…</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-mist dark:bg-white/10">
                      <div
                        className="h-full bg-red transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {submitError && (
                  <p role="alert" className="text-xs font-semibold text-red">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-solid w-full justify-center text-sm"
                >
                  {submitting ? "Submitting Proof…" : "Submit Payment Proof for Verification"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
