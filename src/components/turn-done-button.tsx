"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

/**
 * Lets a member tick their OWN turn as done (and untick a mistake).
 * The database allows nothing else: RLS limits the update to their
 * own row, and a trigger limits it to the status field.
 */
export function TurnDoneButton({
  assignmentId,
  status,
}: {
  assignmentId: string;
  status: "pending" | "done";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase
      .from("turn_assignments")
      .update({ status: status === "done" ? "pending" : "done" })
      .eq("id", assignmentId);
    setBusy(false);
    if (dbError) {
      setError("Could not save — try again.");
      return;
    }
    router.refresh();
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={toggle}
        aria-pressed={status === "done"}
        className={`rounded-md px-3 py-1.5 font-ui text-xs font-semibold transition-colors disabled:cursor-wait disabled:opacity-60 ${
          status === "done"
            ? "border border-line bg-paper-shade text-ink-soft"
            : "bg-ochre text-night hover:bg-[#e9a640]"
        }`}
      >
        {busy ? "…" : status === "done" ? "Done ✓ (undo)" : "Mark done"}
      </button>
      {error && (
        <span role="alert" className="font-ui text-xs text-kumkum">
          {error}
        </span>
      )}
    </span>
  );
}
