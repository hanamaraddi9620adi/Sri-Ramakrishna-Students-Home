"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import type { TurnType } from "@/lib/types";

/**
 * TLP/admin tool: define the kinds of daily work. Deliberately no
 * delete button — deleting a type would take its whole history with
 * it. Retiring a turn = deactivate.
 */
export function TurnTypeManager({
  types,
  adminProfileId,
}: {
  types: TurnType[];
  adminProfileId: string | null;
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

  async function onAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("name") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const people = Number(form.get("people_needed") ?? 1);
    if (!name) {
      setError("The turn needs a name.");
      return;
    }
    const ok = await run(() =>
      supabase.from("turn_types").insert({
        name,
        description: description || null,
        people_needed: Number.isFinite(people) && people >= 1 ? people : 1,
        created_by: adminProfileId,
        updated_by: adminProfileId,
      })
    );
    if (ok) formEl.reset();
  }

  async function onSaveEdit(e: React.FormEvent<HTMLFormElement>, type: TurnType) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const people = Number(form.get("people_needed") ?? type.people_needed);
    if (!name) {
      setError("The turn needs a name.");
      return;
    }
    const ok = await run(() =>
      supabase
        .from("turn_types")
        .update({
          name,
          description: description || null,
          people_needed: Number.isFinite(people) && people >= 1 ? people : 1,
          updated_by: adminProfileId,
        })
        .eq("id", type.id)
    );
    if (ok) setEditingId(null);
  }

  const supabaseForActions = getBrowserSupabase();

  return (
    <div className="space-y-8">
      {types.length > 0 ? (
        <ul className="divide-y divide-line rounded-lg border border-line bg-paper-panel">
          {types.map((t) => (
            <li key={t.id} className="px-5 py-4">
              {editingId === t.id ? (
                <form onSubmit={(e) => onSaveEdit(e, t)} className="space-y-3">
                  <input className="field-input" name="name" defaultValue={t.name}
                    aria-label="Turn name" />
                  <input className="field-input" name="description"
                    defaultValue={t.description ?? ""} aria-label="Description"
                    placeholder="Short description (optional)" />
                  <div className="flex items-end gap-3">
                    <div>
                      <label className="field-label" htmlFor={`tt-people-${t.id}`}>
                        People needed
                      </label>
                      <input className="field-input w-24" id={`tt-people-${t.id}`}
                        name="people_needed" type="number" min={1} max={20}
                        defaultValue={t.people_needed} />
                    </div>
                    <button type="submit" disabled={busy}
                      className="rounded-md bg-ochre px-4 py-2.5 font-ui text-sm font-semibold text-night disabled:opacity-60">
                      Save
                    </button>
                    <button type="button" disabled={busy} onClick={() => setEditingId(null)}
                      className="rounded-md border border-line px-4 py-2.5 font-ui text-sm text-ink-soft">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg text-ink">
                      {t.name}
                      {!t.active && (
                        <span className="ml-2 rounded bg-paper-shade px-1.5 py-0.5 font-ui text-xs text-ink-soft">
                          inactive
                        </span>
                      )}
                    </p>
                    <p className="font-ui text-sm text-ink-soft">
                      {t.people_needed} {t.people_needed === 1 ? "person" : "people"}
                      {t.description ? ` · ${t.description}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" disabled={busy}
                      onClick={() => setEditingId(t.id)}
                      className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-ink-soft transition-colors hover:border-ochre hover:text-ink">
                      Edit
                    </button>
                    <button type="button" disabled={busy || !supabaseForActions}
                      onClick={() =>
                        supabaseForActions &&
                        run(() =>
                          supabaseForActions
                            .from("turn_types")
                            .update({ active: !t.active, updated_by: adminProfileId })
                            .eq("id", t.id)
                        )
                      }
                      className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-ink-soft transition-colors hover:border-ochre hover:text-ink">
                      {t.active ? "Deactivate" : "Reactivate"}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="leading-relaxed text-ink-soft">
          No turn types yet — add the Home&rsquo;s daily works below.
        </p>
      )}

      <form onSubmit={onAdd} className="rounded-lg border border-line bg-paper-panel p-5">
        <p className="field-label">Add a turn type</p>
        <div className="mt-2 space-y-3">
          <input className="field-input" name="name" placeholder="Name — e.g. Dining hall"
            aria-label="Turn name" required />
          <input className="field-input" name="description"
            placeholder="Short description (optional)" aria-label="Description" />
          <div className="flex items-end gap-3">
            <div>
              <label className="field-label" htmlFor="tt-people-new">People needed</label>
              <input className="field-input w-24" id="tt-people-new" name="people_needed"
                type="number" min={1} max={20} defaultValue={1} />
            </div>
            <button type="submit" disabled={busy}
              className="rounded-md bg-ochre px-5 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60">
              Add turn type
            </button>
          </div>
        </div>
      </form>

      {error && (
        <p role="alert"
          className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}
    </div>
  );
}
