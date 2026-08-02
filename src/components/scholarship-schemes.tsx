"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { Eyebrow } from "@/components/blocks";
import type { ScholarshipScheme } from "@/lib/types";

/** Scholarship Manager: keep the list of schemes and their deadlines. */
export function SchemeManager({
  schemes,
  managerProfileId,
}: {
  schemes: ScholarshipScheme[];
  managerProfileId: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function run(action: () => PromiseLike<{ error: { message: string } | null }>) {
    setError(null);
    setBusy(true);
    const { error: dbError } = await action();
    setBusy(false);
    if (dbError) {
      setError(`Could not save: ${dbError.message}`);
      return false;
    }
    router.refresh();
    return true;
  }

  function readForm(form: FormData) {
    const amountRaw = String(form.get("amount") ?? "").trim();
    const deadlineRaw = String(form.get("deadline") ?? "").trim();
    return {
      name: String(form.get("name") ?? "").trim(),
      provider: String(form.get("provider") ?? "").trim() || null,
      amount: amountRaw ? Number(amountRaw) : null,
      deadline: deadlineRaw || null,
      documents_needed: String(form.get("documents_needed") ?? "").trim() || null,
      notes: String(form.get("notes") ?? "").trim() || null,
    };
  }

  async function onAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const formEl = e.currentTarget;
    const values = readForm(new FormData(formEl));
    if (!values.name) {
      setError("The scheme needs a name.");
      return;
    }
    const ok = await run(() =>
      supabase.from("scholarship_schemes").insert({
        ...values,
        created_by: managerProfileId,
        updated_by: managerProfileId,
      })
    );
    if (ok) formEl.reset();
  }

  async function onSave(e: React.FormEvent<HTMLFormElement>, scheme: ScholarshipScheme) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const values = readForm(new FormData(e.currentTarget));
    if (!values.name) {
      setError("The scheme needs a name.");
      return;
    }
    const ok = await run(() =>
      supabase
        .from("scholarship_schemes")
        .update({ ...values, updated_by: managerProfileId })
        .eq("id", scheme.id)
    );
    if (ok) setEditingId(null);
  }

  const supabaseForActions = getBrowserSupabase();

  return (
    <div>
      <Eyebrow>Schemes</Eyebrow>
      <p className="field-hint mb-4 mt-2">
        Every scheme the Home helps its residents apply for. Retire an old one
        by deactivating it — the students&rsquo; records stay.
      </p>

      {schemes.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
          {schemes.map((s) => (
            <li key={s.id} className="bg-paper-panel px-5 py-4">
              {editingId === s.id ? (
                <form onSubmit={(e) => onSave(e, s)} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input className="field-input" name="name" defaultValue={s.name}
                      aria-label="Scheme name" required />
                    <input className="field-input" name="provider" defaultValue={s.provider ?? ""}
                      aria-label="Provider" placeholder="Provider" />
                    <input className="field-input" name="amount" type="number" step="any"
                      defaultValue={s.amount ?? ""} aria-label="Amount" placeholder="Amount (₹)" />
                    <input className="field-input" name="deadline" type="date"
                      defaultValue={s.deadline ?? ""} aria-label="Deadline" />
                  </div>
                  <input className="field-input" name="documents_needed"
                    defaultValue={s.documents_needed ?? ""} aria-label="Documents needed"
                    placeholder="Documents needed" />
                  <input className="field-input" name="notes" defaultValue={s.notes ?? ""}
                    aria-label="Notes" placeholder="Notes" />
                  <div className="flex gap-2">
                    <button type="submit" disabled={busy}
                      className="rounded-md bg-ochre px-5 py-2 font-ui text-sm font-semibold text-night disabled:opacity-60">
                      Save
                    </button>
                    <button type="button" disabled={busy} onClick={() => setEditingId(null)}
                      className="rounded-md border border-line px-5 py-2 font-ui text-sm text-ink-soft">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-lg text-ink">
                      {s.name}
                      {!s.active && (
                        <span className="ml-2 rounded bg-paper-shade px-1.5 py-0.5 font-ui text-xs text-ink-soft">
                          inactive
                        </span>
                      )}
                    </p>
                    <p className="font-ui text-sm text-ink-soft">
                      {[
                        s.provider,
                        s.amount != null && `₹${Number(s.amount)}`,
                        s.deadline &&
                          `closes ${new Date(s.deadline + "T00:00:00").toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}`,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </p>
                    {s.documents_needed && (
                      <p className="mt-1 font-ui text-sm text-ink-soft">
                        Documents: {s.documents_needed}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" disabled={busy} onClick={() => setEditingId(s.id)}
                      className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-ink-soft transition-colors hover:border-ochre hover:text-ink">
                      Edit
                    </button>
                    <button type="button" disabled={busy || !supabaseForActions}
                      onClick={() =>
                        supabaseForActions &&
                        run(() =>
                          supabaseForActions
                            .from("scholarship_schemes")
                            .update({ active: !s.active, updated_by: managerProfileId })
                            .eq("id", s.id)
                        )
                      }
                      className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-ink-soft transition-colors hover:border-ochre hover:text-ink">
                      {s.active ? "Deactivate" : "Reactivate"}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onAdd} className="mt-5 rounded-lg border border-line bg-paper-panel p-5">
        <p className="field-label">Add a scheme</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <input className="field-input" name="name" placeholder="Name — e.g. Post-Matric Scholarship"
            aria-label="Scheme name" required />
          <input className="field-input" name="provider" placeholder="Provider — e.g. Govt. of Karnataka"
            aria-label="Provider" />
          <input className="field-input" name="amount" type="number" step="any"
            placeholder="Amount per year (₹)" aria-label="Amount" />
          <input className="field-input" name="deadline" type="date" aria-label="Deadline" />
        </div>
        <div className="mt-3 grid gap-3">
          <input className="field-input" name="documents_needed"
            placeholder="Documents needed — marks card, income certificate…"
            aria-label="Documents needed" />
          <input className="field-input" name="notes" placeholder="Notes (optional)"
            aria-label="Notes" />
        </div>
        <button type="submit" disabled={busy}
          className="mt-4 rounded-md bg-ochre px-5 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60">
          Add scheme
        </button>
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
