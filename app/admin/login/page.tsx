"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { getClientAuth, isClientFirebaseConfigured } from "@/lib/firebase-client";

interface LoginValues {
  email: string;
  password: string;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginValues>({
    defaultValues: { email: "", password: "" },
  });

  const onLogin = handleSubmit(async (data) => {
    setError("");
    setNotice("");
    if (!isClientFirebaseConfigured()) {
      setError(
        "Firebase Web SDK environment variables (NEXT_PUBLIC_FIREBASE_*) are not configured yet.",
      );
      return;
    }

    setBusy(true);
    try {
      const auth = getClientAuth();
      const cred = await signInWithEmailAndPassword(auth, data.email.trim(), data.password);
      const idToken = await cred.user.getIdToken(true);

      const check = await fetch("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!check.ok) {
        const body = await check.json().catch(() => ({}));
        await auth.signOut();
        setError(body.error || "This account is not authorised for admin access.");
        setBusy(false);
        return;
      }

      router.push("/admin");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to sign in. Check credentials.";
      setError(message);
      setBusy(false);
    }
  });

  const handleResetPassword = async () => {
    setError("");
    setNotice("");
    const email = getValues("email").trim();
    if (!email) {
      setError("Enter your admin email above first to receive a password reset link.");
      return;
    }
    if (!isClientFirebaseConfigured()) {
      setError("Firebase Web SDK is not configured yet.");
      return;
    }
    try {
      await sendPasswordResetEmail(getClientAuth(), email);
      setNotice(`Password reset email sent to ${email}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset email.");
    }
  };

  return (
    <main className="mx-auto max-w-md px-6 pb-20 pt-32">
      <div className="liquid-card rounded-3xl p-7 sm:p-8">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-red">
          Organiser Portal · Restricted
        </p>
        <h1 className="mt-1 text-3xl font-bold">Admin Sign In</h1>
        <p className="mt-2 text-xs text-muted dark:text-zinc-400">
          Authorised GWD | VJIT organisers only. Public admin signup is disabled.
        </p>

        <form onSubmit={onLogin} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Organiser Email
            <input
              {...register("email", { required: "Email is required." })}
              type="email"
              placeholder="organiser@vjit.ac.in"
              className="field"
            />
            {errors.email && (
              <span className="mt-1 block text-xs text-red">{errors.email.message}</span>
            )}
          </label>

          <label className="block text-sm font-medium">
            Password
            <input
              {...register("password", { required: "Password is required." })}
              type="password"
              placeholder="••••••••"
              className="field"
            />
            {errors.password && (
              <span className="mt-1 block text-xs text-red">{errors.password.message}</span>
            )}
          </label>

          {error && (
            <p role="alert" className="text-xs font-semibold text-red">
              {error}
            </p>
          )}
          {notice && <p className="text-xs font-semibold text-emerald-700">{notice}</p>}

          <button
            type="submit"
            disabled={busy}
            className="btn btn-solid w-full justify-center text-sm"
          >
            {busy ? "Verifying Access…" : "Sign In to Dashboard"}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={handleResetPassword}
              className="text-xs font-semibold text-muted underline hover:text-ink dark:text-zinc-400"
            >
              Forgot password? Send reset email
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
