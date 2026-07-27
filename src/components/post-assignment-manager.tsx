"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import {
  POSTS,
  POST_LABELS,
  academicYear,
  type Post,
  type PostAssignment,
} from "@/lib/types";

/**
 * Admin tool on a member's page: assign posts for an academic year,
 * deactivate old ones, remove mistakes. Because rights follow the
 * post, the yearly handover is exactly this screen: deactivate last
 * year's rows, add this year's.
 */
export function PostAssignmentManager({
  profileId,
  assignments,
  adminProfileId,
}: {
  profileId: string;
  assignments: PostAssignment[];
  adminProfileId: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => PromiseLike<{ error: { message: string } | null }>) {
    setError(null);
    setBusy(true);
    const { error: dbError } = await action();
    setBusy(false);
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
    const form = new FormData(e.currentTarget);
    const post = String(form.get("post") ?? "") as Post;
    const year = String(form.get("academic_year") ?? "").trim();
    if (!/^[0-9]{4}-[0-9]{2}$/.test(year)) {
      setError('The academic year must look like "2026-27".');
      return;
    }
    await run(() =>
      supabase.from("post_assignments").insert({
        profile_id: profileId,
        post,
        academic_year: year,
        active: true,
        created_by: adminProfileId,
      })
    );
    (e.target as HTMLFormElement).reset?.();
  }

  const supabaseForActions = getBrowserSupabase();

  return (
    <div>
      {assignments.length > 0 ? (
        <ul className="divide-y divide-line rounded-lg border border-line bg-paper-panel">
          {assignments.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div>
                <span className="font-ui text-sm font-medium text-ink">
                  {POST_LABELS[a.post]}
                </span>
                <span className="ml-3 font-ui text-xs tabular-nums text-ink-soft">
                  {a.academic_year}
                </span>
                {!a.active && (
                  <span className="ml-3 rounded bg-paper-shade px-1.5 py-0.5 font-ui text-xs text-ink-soft">
                    inactive
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy || !supabaseForActions}
                  onClick={() =>
                    supabaseForActions &&
                    run(() =>
                      supabaseForActions
                        .from("post_assignments")
                        .update({ active: !a.active })
                        .eq("id", a.id)
                    )
                  }
                  className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-ink-soft transition-colors hover:border-ochre hover:text-ink"
                >
                  {a.active ? "Deactivate" : "Reactivate"}
                </button>
                <button
                  type="button"
                  disabled={busy || !supabaseForActions}
                  onClick={() =>
                    supabaseForActions &&
                    run(() =>
                      supabaseForActions.from("post_assignments").delete().eq("id", a.id)
                    )
                  }
                  className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-kumkum transition-colors hover:border-kumkum"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="leading-relaxed text-ink-soft">No posts assigned yet.</p>
      )}

      <form onSubmit={onAdd} className="mt-5 flex flex-wrap items-end gap-3">
        <div>
          <label className="field-label" htmlFor="pa-post">Post</label>
          <select className="field-input" id="pa-post" name="post" defaultValue="steward">
            {POSTS.map((p) => (
              <option key={p} value={p}>
                {POST_LABELS[p]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="pa-year">Academic year</label>
          <input
            className="field-input w-32"
            id="pa-year"
            name="academic_year"
            defaultValue={academicYear()}
            pattern="[0-9]{4}-[0-9]{2}"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-ochre px-5 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60"
        >
          Assign post
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum"
        >
          {error}
        </p>
      )}
    </div>
  );
}
