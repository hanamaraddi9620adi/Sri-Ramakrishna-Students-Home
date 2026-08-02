"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import type { AdmissionApplication } from "@/lib/types";

/**
 * Admin only: turn a selected applicant into a member of the Home in
 * one press. The profile is filled from what they wrote on the form,
 * the application is marked joined, and the two are linked so this
 * cannot be done twice by mistake.
 */
export function ConvertToMember({
  application,
  adminProfileId,
}: {
  application: AdmissionApplication;
  adminProfileId: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (application.converted_profile_id || done) {
    return (
      <p className="font-ui text-sm text-ink">
        A member profile has been created from this application.
        {application.email && (
          <>
            {" "}
            Invite <strong>{application.email}</strong> from the Supabase dashboard
            (Authentication → Users → Invite user) so they can log in.
          </>
        )}
      </p>
    );
  }

  async function convert() {
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    if (!application.email) {
      setError(
        "This applicant gave no email address, and a profile needs one to link a login. Add the member by hand under Members instead."
      );
      return;
    }

    setBusy(true);
    setError(null);

    const { data: profile, error: insertError } = await supabase
      .from("profiles")
      .insert({
        email: application.email.toLowerCase(),
        full_name: application.full_name,
        course_type: application.course_type,
        course_name: application.course_name,
        year_of_study: application.year_of_study,
        joined_year: new Date().getFullYear(),
        phone: application.phone,
        guardian_contact: application.guardian_name,
        status: "resident",
        created_by: adminProfileId,
        updated_by: adminProfileId,
      })
      .select("id")
      .maybeSingle<{ id: string }>();

    if (insertError || !profile) {
      setBusy(false);
      setError(
        insertError?.code === "23505"
          ? "A member with this email already exists — link them by hand under Members."
          : `Could not create the profile: ${insertError?.message ?? "unknown error"}`
      );
      return;
    }

    const { error: updateError } = await supabase
      .from("admission_applications")
      .update({ status: "joined", converted_profile_id: profile.id })
      .eq("id", application.id);

    setBusy(false);
    if (updateError) {
      setError(
        `The profile was created, but the application could not be marked joined: ${updateError.message}`
      );
      return;
    }
    setDone(true);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={busy}
        onClick={convert}
        className="rounded-md bg-ochre px-6 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60"
      >
        {busy ? "Creating…" : "Create member profile"}
      </button>
      {error && (
        <p role="alert" className="font-ui text-sm text-kumkum">
          {error}
        </p>
      )}
    </div>
  );
}
