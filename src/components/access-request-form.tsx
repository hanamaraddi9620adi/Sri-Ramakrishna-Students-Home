"use client";

import { useState } from "react";

type Status = "idle" | "submitting" | "success";

/** Public form on /login: ask the Home for a members' login. */
export function AccessRequestForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("submitting");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/request-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "Something went wrong. Please try again.");
        setStatus("idle");
        return;
      }
      setStatus("success");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setStatus("idle");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-md border border-ochre/40 bg-ochre-faint p-6 text-center">
        <p className="font-display text-xl text-ink">Request received.</p>
        <p className="mt-2 leading-relaxed text-ink-soft">
          The Steward will review it. If approved, your login invitation
          arrives by email.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="ar-name">Full name *</label>
          <input className="field-input" id="ar-name" name="full_name" required
            autoComplete="name" />
        </div>
        <div>
          <label className="field-label" htmlFor="ar-email">Email *</label>
          <input className="field-input" id="ar-email" name="email" type="email" required
            autoComplete="email" />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="ar-phone">Phone</label>
          <input className="field-input" id="ar-phone" name="phone" type="tel"
            autoComplete="tel" />
        </div>
        <div>
          <label className="field-label" htmlFor="ar-relation">I am… *</label>
          <select className="field-input" id="ar-relation" name="relation" required
            defaultValue="alumnus">
            <option value="resident">A present resident</option>
            <option value="alumnus">An old boarder (alumnus)</option>
            <option value="committee">A committee member</option>
            <option value="other">Otherwise connected to the Home</option>
          </select>
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="ar-message">
          How are you connected to the Home? *
        </label>
        <textarea className="field-input" id="ar-message" name="message" rows={3} required
          placeholder="e.g. I stayed at the Home 2015–19, room 12. The Steward then was …" />
        <span className="field-hint">
          A line the Steward can recognise you by — years, room, batch.
        </span>
      </div>

      {error && (
        <p role="alert"
          className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}

      <button type="submit" disabled={status === "submitting"}
        className="rounded-md border border-ochre px-6 py-2.5 font-ui text-sm font-semibold text-ochre-text transition-colors hover:bg-ochre-faint disabled:cursor-wait disabled:opacity-60">
        {status === "submitting" ? "Sending…" : "Request access"}
      </button>
    </form>
  );
}
