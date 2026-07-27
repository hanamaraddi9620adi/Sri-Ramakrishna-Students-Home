"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

/**
 * Admin-only: delete a genuinely wrong register entry. The database
 * reverses the stock effect automatically (and refuses if that would
 * push the stock below zero).
 */
export function EntryDeleteButton({ entryId }: { entryId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase
      .from("register_entries")
      .delete()
      .eq("id", entryId);
    setBusy(false);
    if (dbError) {
      setError(dbError.message.replace(/^.*?: /, ""));
      return;
    }
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="font-ui text-xs font-medium text-kumkum hover:underline"
      >
        Delete entry…
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={onDelete}
        className="rounded-md bg-kumkum px-3 py-1 font-ui text-xs font-semibold text-paper disabled:opacity-60"
      >
        {busy ? "Deleting…" : "Yes, delete"}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => setConfirming(false)}
        className="rounded-md border border-line px-3 py-1 font-ui text-xs text-ink-soft"
      >
        Cancel
      </button>
      {error && (
        <span role="alert" className="font-ui text-xs text-kumkum">
          {error}
        </span>
      )}
    </span>
  );
}
