"use client";

import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

type Status = "idle" | "uploading" | "success";

const MAX_BYTES = 5 * 1024 * 1024; // matches the bucket's own limit
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

/**
 * Public form: send a photograph of the Home. The file goes into the
 * gallery bucket under an unguessable random name, and a pending row
 * is created. Nothing is shown on the site until the admin or the
 * Steward accepts it.
 */
export function GalleryUpload() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const supabase = getBrowserSupabase();
    if (!supabase) {
      setError("The gallery is not connected yet. Please try again later.");
      return;
    }

    const form = new FormData(e.currentTarget);
    const file = form.get("photo");
    const caption = String(form.get("caption") ?? "").trim();
    const takenNote = String(form.get("taken_note") ?? "").trim();
    const uploaderName = String(form.get("uploader_name") ?? "").trim();
    const uploaderEmail = String(form.get("uploader_email") ?? "").trim();

    if (!(file instanceof File) || file.size === 0) {
      setError("Please choose a photograph.");
      return;
    }
    if (!ALLOWED.includes(file.type)) {
      setError("Only JPG, PNG or WebP images can be sent.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("That photograph is larger than 5 MB. Please send a smaller copy.");
      return;
    }
    if (!uploaderName || !caption) {
      setError("Please give your name and a line describing the photograph.");
      return;
    }

    setStatus("uploading");

    // Unguessable name, original extension kept.
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `submissions/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("gallery")
      .upload(path, file, { cacheControl: "3600", upsert: false });
    if (uploadError) {
      setStatus("idle");
      setError(
        uploadError.message.toLowerCase().includes("bucket")
          ? "The gallery storage is not set up yet — please tell the website admin."
          : `The photograph could not be sent: ${uploadError.message}`
      );
      return;
    }

    const { error: rowError } = await supabase.from("gallery_submissions").insert({
      storage_path: path,
      caption,
      taken_note: takenNote || null,
      uploader_name: uploaderName,
      uploader_email: uploaderEmail || null,
    });
    if (rowError) {
      // Do not leave the file orphaned if the row could not be written.
      await supabase.storage.from("gallery").remove([path]);
      setStatus("idle");
      setError(`The photograph could not be recorded: ${rowError.message}`);
      return;
    }

    setStatus("success");
  }

  if (status === "success") {
    return (
      <div className="rounded-lg border border-ochre/40 bg-ochre-faint p-6 text-center">
        <p className="font-display text-xl text-ink">Photograph received.</p>
        <p className="mt-2 leading-relaxed text-ink-soft">
          Thank you. The Steward will look at it, and if it belongs in the
          Home&rsquo;s album it will appear here shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setFileName(null);
          }}
          className="mt-5 rounded-md border border-ochre px-5 py-2 font-ui text-sm font-semibold text-ochre-text transition-colors hover:bg-ochre/10"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <label className="field-label" htmlFor="g-photo">Photograph *</label>
        <input
          className="field-input file:mr-3 file:rounded file:border-0 file:bg-paper-shade file:px-3 file:py-1.5 file:font-ui file:text-sm file:text-ink"
          id="g-photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
        />
        <span className="field-hint">
          JPG, PNG or WebP, up to 5 MB.{fileName && ` Chosen: ${fileName}`}
        </span>
      </div>

      <div>
        <label className="field-label" htmlFor="g-caption">What does it show? *</label>
        <input className="field-input" id="g-caption" name="caption" required maxLength={200}
          placeholder="e.g. The prayer hall on Sri Ramakrishna Jayanti" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="g-when">When was it taken?</label>
          <input className="field-input" id="g-when" name="taken_note" maxLength={100}
            placeholder="e.g. 2019, or my batch 2004–08" />
        </div>
        <div>
          <label className="field-label" htmlFor="g-name">Your name *</label>
          <input className="field-input" id="g-name" name="uploader_name" required
            maxLength={120} autoComplete="name" />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="g-email">Your email</label>
        <input className="field-input" id="g-email" name="uploader_email" type="email"
          maxLength={200} autoComplete="email" />
        <span className="field-hint">
          Only so the Home can reach you about the photograph. Never shown on the site.
        </span>
      </div>

      {error && (
        <p role="alert"
          className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}

      <button type="submit" disabled={status === "uploading"}
        className="rounded-md bg-ochre px-6 py-3 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60">
        {status === "uploading" ? "Sending…" : "Send photograph"}
      </button>
      <p className="field-hint !mt-3">
        Every photograph is reviewed before it appears. Please send only
        pictures of the Home and its occasions.
      </p>
    </form>
  );
}
