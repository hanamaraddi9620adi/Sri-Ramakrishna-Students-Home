"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import { galleryPhotoUrl, type GallerySubmission } from "@/lib/gallery";

/**
 * Admin / Steward: look at each submitted photograph and decide.
 * Accepting publishes it to the gallery; rejecting deletes the file
 * from storage as well, so nothing unwanted lingers on the server.
 */
export function GalleryReview({
  submissions,
  reviewerProfileId,
}: {
  submissions: GallerySubmission[];
  reviewerProfileId: string | null;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function decide(s: GallerySubmission, decision: "approved" | "rejected") {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusyId(s.id);
    setError(null);

    const { error: updateError } = await supabase
      .from("gallery_submissions")
      .update({
        status: decision,
        reviewed_by: reviewerProfileId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", s.id);

    if (updateError) {
      setBusyId(null);
      setError(`Could not save the decision: ${updateError.message}`);
      return;
    }

    // A rejected photograph should not stay on the server.
    if (decision === "rejected") {
      await supabase.storage.from("gallery").remove([s.storage_path]);
    }

    setBusyId(null);
    router.refresh();
  }

  return (
    <div>
      <ul className="grid gap-6 sm:grid-cols-2">
        {submissions.map((s) => (
          <li
            key={s.id}
            className="overflow-hidden rounded-lg border border-line bg-paper-panel"
          >
            <div className="relative aspect-[4/3] bg-paper-shade">
              <Image
                src={galleryPhotoUrl(s.storage_path)}
                alt={s.caption}
                fill
                sizes="(min-width: 640px) 45vw, 90vw"
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="p-5">
              <p className="font-display text-lg leading-snug text-ink">{s.caption}</p>
              <p className="mt-1.5 font-ui text-sm text-ink-soft">
                Sent by {s.uploader_name}
                {s.taken_note && ` · ${s.taken_note}`}
              </p>
              {s.uploader_email && (
                <p className="font-ui text-xs text-ink-soft">{s.uploader_email}</p>
              )}
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  disabled={busyId === s.id}
                  onClick={() => decide(s, "approved")}
                  className="rounded-md bg-ochre px-4 py-2 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60"
                >
                  {busyId === s.id ? "…" : "Accept"}
                </button>
                <button
                  type="button"
                  disabled={busyId === s.id}
                  onClick={() => decide(s, "rejected")}
                  className="rounded-md border border-line px-4 py-2 font-ui text-sm font-medium text-ink-soft transition-colors hover:border-kumkum hover:text-kumkum disabled:opacity-60"
                >
                  Reject &amp; delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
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
