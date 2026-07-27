"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { courses } from "@/content/site";
import type { Profile } from "@/lib/types";

/**
 * Admin form to create or edit a member profile. Writes go straight
 * to Supabase from the browser — Row Level Security only lets an
 * admin's session through, so there is no separate API to secure.
 */
export function MemberForm({
  profile,
  adminProfileId,
}: {
  /** Existing profile when editing; omit to create. */
  profile?: Profile;
  /** The admin's own profile id, recorded in the audit columns. */
  adminProfileId: string | null;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError("Not connected to the database.");
      return;
    }

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const full_name = String(form.get("full_name") ?? "").trim();
    if (!full_name || !email) {
      setError("Name and email are required — the email is how their login connects.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("That email address does not look right.");
      return;
    }

    const joinedYearRaw = String(form.get("joined_year") ?? "").trim();
    const values = {
      email,
      full_name,
      course_type: String(form.get("course_type") ?? "") || null,
      course_name: String(form.get("course_name") ?? "").trim() || null,
      year_of_study: String(form.get("year_of_study") ?? "").trim() || null,
      joined_year: joinedYearRaw ? Number(joinedYearRaw) : null,
      room: String(form.get("room") ?? "").trim() || null,
      phone: String(form.get("phone") ?? "").trim() || null,
      guardian_contact: String(form.get("guardian_contact") ?? "").trim() || null,
      status: String(form.get("status") ?? "resident"),
    };

    setSubmitting(true);
    const query = profile
      ? supabase
          .from("profiles")
          .update({ ...values, updated_by: adminProfileId })
          .eq("id", profile.id)
      : supabase
          .from("profiles")
          .insert({ ...values, created_by: adminProfileId, updated_by: adminProfileId });

    const { error: dbError } = await query;
    if (dbError) {
      setSubmitting(false);
      setError(
        dbError.code === "23505"
          ? "A member with this email already exists."
          : `Could not save: ${dbError.message}`
      );
      return;
    }

    router.push("/app/members");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="m-name">Full name *</label>
          <input className="field-input" id="m-name" name="full_name" required
            defaultValue={profile?.full_name} />
        </div>
        <div>
          <label className="field-label" htmlFor="m-email">Email *</label>
          <input className="field-input" id="m-email" name="email" type="email" required
            defaultValue={profile?.email} />
          <span className="field-hint">
            Must match the email you invite them with in Supabase — that is how
            their login links to this profile.
          </span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="field-label" htmlFor="m-course-type">Course type</label>
          <select className="field-input" id="m-course-type" name="course_type"
            defaultValue={profile?.course_type ?? ""}>
            <option value="">—</option>
            {courses.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="m-course-name">Course name</label>
          <input className="field-input" id="m-course-name" name="course_name"
            placeholder="e.g. B.E. Computer Science" defaultValue={profile?.course_name ?? ""} />
        </div>
        <div>
          <label className="field-label" htmlFor="m-year">Year of study</label>
          <input className="field-input" id="m-year" name="year_of_study"
            placeholder="e.g. 3rd year" defaultValue={profile?.year_of_study ?? ""} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="field-label" htmlFor="m-joined">Joined the Home (year)</label>
          <input className="field-input" id="m-joined" name="joined_year" type="number"
            min={1919} max={2100} defaultValue={profile?.joined_year ?? ""} />
        </div>
        <div>
          <label className="field-label" htmlFor="m-room">Room</label>
          <input className="field-input" id="m-room" name="room"
            defaultValue={profile?.room ?? ""} />
        </div>
        <div>
          <label className="field-label" htmlFor="m-status">Status</label>
          <select className="field-input" id="m-status" name="status"
            defaultValue={profile?.status ?? "resident"}>
            <option value="resident">Resident</option>
            <option value="alumnus">Alumnus</option>
            <option value="committee">Committee (non-resident)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="m-phone">Phone</label>
          <input className="field-input" id="m-phone" name="phone" type="tel"
            defaultValue={profile?.phone ?? ""} />
        </div>
        <div>
          <label className="field-label" htmlFor="m-guardian">Guardian contact</label>
          <input className="field-input" id="m-guardian" name="guardian_contact"
            placeholder="Name · phone" defaultValue={profile?.guardian_contact ?? ""} />
        </div>
      </div>

      {error && (
        <p role="alert"
          className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}

      <button type="submit" disabled={submitting}
        className="rounded-md bg-ochre px-7 py-3 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60">
        {submitting ? "Saving…" : profile ? "Save changes" : "Add member"}
      </button>
    </form>
  );
}
