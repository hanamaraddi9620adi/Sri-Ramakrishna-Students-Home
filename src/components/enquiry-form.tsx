"use client";

import { useState } from "react";

type Status = "idle" | "submitting" | "success";

export function EnquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("submitting");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/enquiry", {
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
        <p className="font-display text-xl text-ink">Message received.</p>
        <p className="mt-2 leading-relaxed text-ink-soft">
          Thank you for writing to the Home. The office will get back to you.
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

      <div>
        <label className="field-label" htmlFor="enq-name">Your name *</label>
        <input className="field-input" id="enq-name" name="name" required autoComplete="name" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="enq-email">Email</label>
          <input className="field-input" id="enq-email" name="email" type="email" autoComplete="email" />
        </div>
        <div>
          <label className="field-label" htmlFor="enq-phone">Phone</label>
          <input className="field-input" id="enq-phone" name="phone" type="tel" autoComplete="tel" />
        </div>
      </div>
      <p className="field-hint !mt-0">Give at least one — email or phone — so we can reply.</p>
      <div>
        <label className="field-label" htmlFor="enq-message">Your message *</label>
        <textarea className="field-input" id="enq-message" name="message" rows={5} required />
      </div>

      {error && (
        <p role="alert" className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="rounded-md bg-ochre px-7 py-3 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
