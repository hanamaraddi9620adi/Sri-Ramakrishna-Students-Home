"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

export function LoginForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError(
        "The members' area is not connected yet. Ask the website admin to configure the database keys."
      );
      return;
    }

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (!email || !password) {
      setError("Please enter both your email and your password.");
      return;
    }

    setSubmitting(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      setSubmitting(false);
      setError(
        signInError.message === "Invalid login credentials"
          ? "That email and password do not match. Try again, or ask the admin to reset your password."
          : "Could not sign in. Check your connection and try again."
      );
      return;
    }

    // Refresh so the middleware and server components see the new session.
    router.push("/app");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <label className="field-label" htmlFor="login-email">
          Email
        </label>
        <input
          className="field-input"
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
        />
      </div>
      <div>
        <label className="field-label" htmlFor="login-password">
          Password
        </label>
        <input
          className="field-input"
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-md bg-ochre px-7 py-3 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60"
      >
        {submitting ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
