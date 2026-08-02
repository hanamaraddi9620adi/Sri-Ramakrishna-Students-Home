"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import {
  ADMISSION_STATUSES,
  ADMISSION_STATUS_LABELS,
  type AdmissionApplication,
  type AdmissionStatus,
} from "@/lib/types";

/**
 * Where the committee moves an application along, fixes the interview
 * date, and writes down what was decided and why.
 */
export function AdmissionDecision({ application }: { application: AdmissionApplication }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save(patch: Partial<AdmissionApplication>) {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    setSaved(false);
    const { error: dbError } = await supabase
      .from("admission_applications")
      .update(patch)
      .eq("id", application.id);
    setBusy(false);
    if (dbError) {
      setError(`Could not save: ${dbError.message}`);
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <div className="space-y-5 rounded-lg border border-line bg-paper-panel p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="ad-status">Where it stands</label>
          <select
            className="field-input"
            id="ad-status"
            value={application.status}
            disabled={busy}
            onChange={(e) => save({ status: e.target.value as AdmissionStatus })}
          >
            {ADMISSION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ADMISSION_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="ad-date">Interview date</label>
          <input
            className="field-input"
            id="ad-date"
            type="date"
            defaultValue={application.interview_date ?? ""}
            disabled={busy}
            onBlur={(e) => {
              const next = e.target.value || null;
              if (next !== (application.interview_date ?? null)) {
                save({ interview_date: next });
              }
            }}
          />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="ad-remarks">Committee remarks</label>
        <textarea
          className="field-input"
          id="ad-remarks"
          rows={4}
          defaultValue={application.committee_remarks ?? ""}
          disabled={busy}
          placeholder="What the committee observed — merit, need, anything to verify at the interview."
          onBlur={(e) => {
            const next = e.target.value.trim() || null;
            if (next !== (application.committee_remarks ?? null)) {
              save({ committee_remarks: next });
            }
          }}
        />
        <span className="field-hint">Saved when you click away from the box.</span>
      </div>

      {error && (
        <p role="alert" className="font-ui text-sm text-kumkum">
          {error}
        </p>
      )}
      {saved && !error && (
        <p role="status" className="font-ui text-sm text-ochre-text">
          Saved.
        </p>
      )}
    </div>
  );
}
