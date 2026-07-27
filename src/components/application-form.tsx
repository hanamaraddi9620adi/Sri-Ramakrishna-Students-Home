"use client";

import { useState } from "react";
import { courses } from "@/content/site";

const yearOptions = [
  "Joining 1st year",
  "1st year",
  "2nd year",
  "3rd year",
  "4th year",
  "Final year",
  "Postgraduate",
];

type Status = "idle" | "submitting" | "success";

export function ApplicationForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setStatus("submitting");

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch("/api/apply", {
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
      <div className="rounded-lg border border-ochre/40 bg-ochre-faint p-8 text-center sm:p-10">
        <p className="font-display text-2xl text-ink">Application received.</p>
        <p className="mx-auto mt-3 max-w-prose2 leading-relaxed text-ink-soft">
          Your application has reached the Home. The management committee reviews
          applications on merit and need; if you are shortlisted, you will be called
          for an interview at the Home. Keep your documents ready.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {/* Honeypot — hidden from people, filled by bots */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset className="space-y-5">
        <legend className="label kumkum-dot mb-4 text-ink-soft">About you</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="full_name">Full name *</label>
            <input className="field-input" id="full_name" name="full_name" required autoComplete="name" />
          </div>
          <div>
            <label className="field-label" htmlFor="date_of_birth">Date of birth</label>
            <input className="field-input" id="date_of_birth" name="date_of_birth" type="date" />
          </div>
          <div>
            <label className="field-label" htmlFor="phone">Phone *</label>
            <input className="field-input" id="phone" name="phone" type="tel" required autoComplete="tel" />
          </div>
          <div>
            <label className="field-label" htmlFor="email">Email</label>
            <input className="field-input" id="email" name="email" type="email" autoComplete="email" />
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="address">Home address (native place) *</label>
          <textarea className="field-input" id="address" name="address" rows={2} required />
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="label kumkum-dot mb-4 text-ink-soft">Your studies</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="course_type">Path of study *</label>
            <select className="field-input" id="course_type" name="course_type" required defaultValue="">
              <option value="" disabled>Select…</option>
              {courses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="course_name">Course *</label>
            <input className="field-input" id="course_name" name="course_name" placeholder="e.g. B.E. Computer Science" required />
          </div>
          <div>
            <label className="field-label" htmlFor="college_name">College in Bengaluru *</label>
            <input className="field-input" id="college_name" name="college_name" required />
          </div>
          <div>
            <label className="field-label" htmlFor="year_of_study">Year of study *</label>
            <select className="field-input" id="year_of_study" name="year_of_study" required defaultValue="">
              <option value="" disabled>Select…</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="previous_marks">Marks in your last examination *</label>
          <input className="field-input" id="previous_marks" name="previous_marks" placeholder="e.g. 92% in 2nd PUC, or CGPA 8.9" required />
          <span className="field-hint">Merit is the first thing the committee looks at. Write it exactly as it appears on your marks card.</span>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="label kumkum-dot mb-4 text-ink-soft">Your family</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="guardian_name">Parent / guardian name *</label>
            <input className="field-input" id="guardian_name" name="guardian_name" required />
          </div>
          <div>
            <label className="field-label" htmlFor="guardian_occupation">Guardian&rsquo;s occupation</label>
            <input className="field-input" id="guardian_occupation" name="guardian_occupation" />
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="family_income">Annual family income *</label>
          <input className="field-input" id="family_income" name="family_income" placeholder="e.g. ₹1,20,000 per year" required />
          <span className="field-hint">An income certificate will be asked for at the interview.</span>
        </div>
      </fieldset>

      <fieldset>
        <legend className="label kumkum-dot mb-4 text-ink-soft">In your words</legend>
        <label className="field-label" htmlFor="reason">Why do you seek admission to the Home? *</label>
        <textarea
          className="field-input"
          id="reason"
          name="reason"
          rows={5}
          required
          placeholder="Tell the committee about your circumstances, your studies and your goals."
        />
      </fieldset>

      {error && (
        <p role="alert" className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="rounded-md bg-ochre px-7 py-3 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60"
        >
          {status === "submitting" ? "Sending your application…" : "Submit application"}
        </button>
        <p className="font-ui text-xs text-ink-soft">
          Your application goes only to the Home&rsquo;s office. Nothing is shared elsewhere.
        </p>
      </div>
    </form>
  );
}
