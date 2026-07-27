"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

/** Admin-only soft delete with an explicit typed confirmation. */
export function MemberSoftDelete({
  profileId,
  name,
  adminProfileId,
}: {
  profileId: string;
  name: string;
  adminProfileId: string | null;
}) {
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
      .from("profiles")
      .update({ deleted_at: new Date().toISOString(), updated_by: adminProfileId })
      .eq("id", profileId);
    setBusy(false);
    if (dbError) {
      setError(`Could not remove: ${dbError.message}`);
      return;
    }
    router.push("/app/members");
    router.refresh();
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-md border border-kumkum/50 px-4 py-2 font-ui text-sm font-medium text-kumkum transition-colors hover:bg-kumkum/5"
      >
        Remove {name}…
      </button>
    );
  }

  return (
    <div className="space-y-3">
      <p className="font-ui text-sm text-ink">
        Really remove <strong>{name}</strong> from the members&rsquo; area?
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onDelete}
          className="rounded-md bg-kumkum px-4 py-2 font-ui text-sm font-semibold text-paper transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? "Removing…" : "Yes, remove"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirming(false)}
          className="rounded-md border border-line px-4 py-2 font-ui text-sm font-medium text-ink-soft"
        >
          Cancel
        </button>
      </div>
      {error && (
        <p role="alert" className="font-ui text-sm text-kumkum">
          {error}
        </p>
      )}
    </div>
  );
}
