"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { Eyebrow } from "@/components/blocks";
import {
  SCHOLARSHIP_STATUSES,
  SCHOLARSHIP_STATUS_LABELS,
  type Profile,
  type ScholarshipApplication,
  type ScholarshipScheme,
  type ScholarshipStatus,
} from "@/lib/types";

type Resident = Pick<Profile, "id" | "full_name">;

/**
 * Scholarship Manager: who has applied for what, and how far it has
 * got. Status and amount are changed in place — this is the screen
 * the Manager lives on during scholarship season.
 */
export function ScholarshipTracker({
  schemes,
  applications,
  residents,
  managerProfileId,
}: {
  schemes: ScholarshipScheme[];
  applications: ScholarshipApplication[];
  residents: Resident[];
  managerProfileId: string | null;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const schemeById = new Map(schemes.map((s) => [s.id, s]));
  const residentById = new Map(residents.map((r) => [r.id, r]));

  async function update(
    id: string,
    patch: Partial<Pick<ScholarshipApplication, "status" | "amount_received" | "remarks">>
  ) {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusyId(id);
    setError(null);
    const { error: dbError } = await supabase
      .from("scholarship_applications")
      .update({ ...patch, updated_by: managerProfileId })
      .eq("id", id);
    setBusyId(null);
    if (dbError) {
      setError(`Could not save: ${dbError.message}`);
      return;
    }
    router.refresh();
  }

  async function onAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const scheme_id = String(form.get("scheme_id") ?? "");
    const profile_id = String(form.get("profile_id") ?? "");
    if (!scheme_id || !profile_id) {
      setError("Choose both a scheme and a student.");
      return;
    }
    setBusyId("new");
    setError(null);
    const { error: dbError } = await supabase.from("scholarship_applications").insert({
      scheme_id,
      profile_id,
      updated_by: managerProfileId,
    });
    setBusyId(null);
    if (dbError) {
      setError(
        dbError.code === "23505"
          ? "That student is already recorded against this scheme."
          : `Could not add: ${dbError.message}`
      );
      return;
    }
    formEl.reset();
    router.refresh();
  }

  return (
    <div>
      <Eyebrow>Who has applied for what</Eyebrow>
      <p className="field-hint mb-4 mt-2">
        Each resident&rsquo;s scholarship, and how far it has travelled. Only
        you and the admin see this table; every student sees their own rows.
      </p>

      {applications.length === 0 ? (
        <p className="leading-relaxed text-ink-soft">
          Nothing recorded yet — add the first one below.
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
          {applications.map((a) => (
            <li key={a.id} className="bg-paper-panel px-5 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="font-display text-lg text-ink">
                  {residentById.get(a.profile_id)?.full_name ?? "—"}
                </p>
                <p className="font-ui text-sm text-ink-soft">
                  {schemeById.get(a.scheme_id)?.name ?? "Scheme"}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-3">
                <div>
                  <label className="field-label" htmlFor={`st-${a.id}`}>Status</label>
                  <select
                    className="field-input w-48"
                    id={`st-${a.id}`}
                    value={a.status}
                    disabled={busyId === a.id}
                    onChange={(e) => update(a.id, { status: e.target.value as ScholarshipStatus })}
                  >
                    {SCHOLARSHIP_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {SCHOLARSHIP_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor={`amt-${a.id}`}>Amount received (₹)</label>
                  <input
                    className="field-input w-40"
                    id={`amt-${a.id}`}
                    type="number"
                    step="any"
                    min={0}
                    defaultValue={a.amount_received ?? ""}
                    disabled={busyId === a.id}
                    onBlur={(e) => {
                      const raw = e.target.value.trim();
                      const next = raw ? Number(raw) : null;
                      if (next !== (a.amount_received ?? null)) {
                        update(a.id, { amount_received: next });
                      }
                    }}
                  />
                </div>
                <div className="min-w-[12rem] flex-1">
                  <label className="field-label" htmlFor={`rem-${a.id}`}>Remarks</label>
                  <input
                    className="field-input"
                    id={`rem-${a.id}`}
                    defaultValue={a.remarks ?? ""}
                    disabled={busyId === a.id}
                    placeholder="e.g. bank details submitted"
                    onBlur={(e) => {
                      const next = e.target.value.trim() || null;
                      if (next !== (a.remarks ?? null)) update(a.id, { remarks: next });
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onAdd} className="mt-5 rounded-lg border border-line bg-paper-panel p-5">
        <p className="field-label">Record an application</p>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <div>
            <label className="field-label" htmlFor="sa-student">Student</label>
            <select className="field-input w-56" id="sa-student" name="profile_id" required>
              <option value="">Choose…</option>
              {residents.map((r) => (
                <option key={r.id} value={r.id}>{r.full_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="sa-scheme">Scheme</label>
            <select className="field-input w-56" id="sa-scheme" name="scheme_id" required>
              <option value="">Choose…</option>
              {schemes.filter((s) => s.active).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={busyId === "new"}
            className="rounded-md bg-ochre px-5 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60">
            Add
          </button>
        </div>
      </form>

      {error && (
        <p role="alert"
          className="mt-4 rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}
    </div>
  );
}
