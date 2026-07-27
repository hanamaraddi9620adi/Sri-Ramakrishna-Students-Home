"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import type { AssignmentRow } from "@/lib/turns";
import type { Profile, TurnType } from "@/lib/types";

type Resident = Pick<Profile, "id" | "full_name">;

/** One slot of the draft: this turn type still needs a person. */
type DraftSlot = {
  turnTypeId: string;
  turnTypeName: string;
  slotIndex: number;
  profileId: string;
};

/**
 * The TLP's allotment screen for one day.
 *
 * FAIRNESS, in plain words: for every open slot we score each
 * resident by how much they have already carried lately —
 *
 *   score = (times they did THIS turn in the last 30 days) × 3
 *         + (all their turns in the last 30 days)
 *         + (turns already drafted for them today) × 2
 *         + a small random jitter
 *
 * — and give the slot to the LOWEST score. So the person who has
 * done this turn least recently, and has the lightest recent load,
 * comes first; the jitter breaks ties randomly so equals take
 * honest chances. The TLP can still change any slot by hand before
 * publishing — the machine proposes, the TLP disposes.
 */
function generateDraft(
  types: TurnType[],
  residents: Resident[],
  history: AssignmentRow[]
): DraftSlot[] {
  const totals = new Map<string, number>();
  const perType = new Map<string, number>(); // key: profileId|turnTypeId
  for (const h of history) {
    totals.set(h.profile_id, (totals.get(h.profile_id) ?? 0) + 1);
    const key = `${h.profile_id}|${h.turn_type_id}`;
    perType.set(key, (perType.get(key) ?? 0) + 1);
  }

  const draftedToday = new Map<string, number>();
  const slots: DraftSlot[] = [];

  for (const type of types) {
    for (let i = 0; i < type.people_needed; i++) {
      let best: Resident | null = null;
      let bestScore = Infinity;
      for (const r of residents) {
        // One person, one slot of the same turn — no doubling up.
        const alreadyInThisTurn = slots.some(
          (s) => s.turnTypeId === type.id && s.profileId === r.id
        );
        if (alreadyInThisTurn) continue;
        const score =
          (perType.get(`${r.id}|${type.id}`) ?? 0) * 3 +
          (totals.get(r.id) ?? 0) +
          (draftedToday.get(r.id) ?? 0) * 2 +
          Math.random();
        if (score < bestScore) {
          bestScore = score;
          best = r;
        }
      }
      if (!best) continue; // fewer residents than slots — leave it unfilled
      draftedToday.set(best.id, (draftedToday.get(best.id) ?? 0) + 1);
      slots.push({
        turnTypeId: type.id,
        turnTypeName: type.name,
        slotIndex: i,
        profileId: best.id,
      });
    }
  }
  return slots;
}

export function TurnAllotment({
  date,
  types,
  residents,
  existing,
  history,
  tlpProfileId,
}: {
  date: string;
  types: TurnType[];
  residents: Resident[];
  existing: AssignmentRow[];
  history: AssignmentRow[];
  tlpProfileId: string | null;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftSlot[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recent-load table shown beside the draft, so the TLP can defend
  // every line of the list on the spot.
  const load = useMemo(() => {
    const totals = new Map<string, number>();
    for (const h of history) {
      totals.set(h.profile_id, (totals.get(h.profile_id) ?? 0) + 1);
    }
    return residents
      .map((r) => ({ name: r.full_name, count: totals.get(r.id) ?? 0 }))
      .sort((a, b) => a.count - b.count || a.name.localeCompare(b.name));
  }, [residents, history]);

  async function publish() {
    if (!draft || draft.length === 0) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase.from("turn_assignments").insert(
      draft.map((s) => ({
        turn_date: date,
        turn_type_id: s.turnTypeId,
        profile_id: s.profileId,
        assigned_by: tlpProfileId,
      }))
    );
    setBusy(false);
    if (dbError) {
      setError(`Could not publish: ${dbError.message}`);
      return;
    }
    setDraft(null);
    router.refresh();
  }

  async function removeDay() {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase
      .from("turn_assignments")
      .delete()
      .eq("turn_date", date);
    setBusy(false);
    if (dbError) {
      setError(`Could not remove: ${dbError.message}`);
      return;
    }
    router.refresh();
  }

  async function reassign(assignmentId: string, profileId: string) {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase
      .from("turn_assignments")
      .update({ profile_id: profileId, status: "pending" })
      .eq("id", assignmentId);
    setBusy(false);
    if (dbError) {
      setError(`Could not swap: ${dbError.message}`);
      return;
    }
    router.refresh();
  }

  if (types.length === 0) {
    return (
      <p className="leading-relaxed text-ink-soft">
        No active turn types yet — define them under Turn types first.
      </p>
    );
  }
  if (residents.length === 0) {
    return (
      <p className="leading-relaxed text-ink-soft">
        No residents in the members list yet — add members first.
      </p>
    );
  }

  return (
    <div className="space-y-10">
      {/* ── The day already has a published list ── */}
      {existing.length > 0 && (
        <div>
          <p className="field-label">Published allotment — swap people if needed</p>
          <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-paper-panel">
            {existing.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <span className="font-ui text-sm text-ink">{a.turn_type?.name}</span>
                <select
                  className="field-input w-56"
                  aria-label={`Who does ${a.turn_type?.name}`}
                  value={a.profile_id}
                  disabled={busy}
                  onChange={(e) => reassign(a.id, e.target.value)}
                >
                  {residents.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.full_name}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={busy}
            onClick={removeDay}
            className="mt-4 rounded-md border border-kumkum/50 px-4 py-2 font-ui text-sm font-medium text-kumkum transition-colors hover:bg-kumkum/5"
          >
            Remove this day&rsquo;s allotment
          </button>
        </div>
      )}

      {/* ── Draft a new list ── */}
      {existing.length === 0 && (
        <div>
          {draft === null ? (
            <button
              type="button"
              onClick={() => setDraft(generateDraft(types, residents, history))}
              className="rounded-md bg-ochre px-6 py-3 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640]"
            >
              Generate a fair draft
            </button>
          ) : (
            <>
              <p className="field-label">
                Draft — adjust any slot, then publish
              </p>
              <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-paper-panel">
                {draft.map((slot, i) => (
                  <li
                    key={`${slot.turnTypeId}-${slot.slotIndex}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                  >
                    <span className="font-ui text-sm text-ink">{slot.turnTypeName}</span>
                    <select
                      className="field-input w-56"
                      aria-label={`Who does ${slot.turnTypeName}`}
                      value={slot.profileId}
                      onChange={(e) => {
                        const next = [...draft];
                        next[i] = { ...slot, profileId: e.target.value };
                        setDraft(next);
                      }}
                    >
                      {residents.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.full_name}
                        </option>
                      ))}
                    </select>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={publish}
                  className="rounded-md bg-ochre px-6 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60"
                >
                  {busy ? "Publishing…" : "Publish allotment"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setDraft(generateDraft(types, residents, history))}
                  className="rounded-md border border-line px-5 py-2.5 font-ui text-sm font-medium text-ink-soft transition-colors hover:border-ochre hover:text-ink"
                >
                  Shuffle again
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setDraft(null)}
                  className="rounded-md border border-line px-5 py-2.5 font-ui text-sm font-medium text-ink-soft"
                >
                  Discard
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {error && (
        <p role="alert"
          className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}

      {/* ── Recent load, lightest first — the TLP's defence ── */}
      <div>
        <p className="field-label">Turns in the last 30 days (lightest first)</p>
        <div className="mt-2 overflow-hidden rounded-lg border border-line">
          <table className="w-full bg-paper-panel font-ui text-sm">
            <tbody>
              {load.map((l) => (
                <tr key={l.name} className="border-b border-line last:border-0">
                  <td className="px-4 py-2 text-ink">{l.name}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-ink-soft">{l.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
