"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";
import type { Announcement } from "@/lib/types";

/** Composer for admin/Steward: title, body, and the audience choice. */
export function AnnouncementComposer({
  authorProfileId,
}: {
  authorProfileId: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const title = String(form.get("title") ?? "").trim();
    const body = String(form.get("body") ?? "").trim();
    const audience = form.get("audience") === "public" ? "public" : "internal";
    if (!title || !body) {
      setError("A notice needs both a title and its text.");
      return;
    }

    setBusy(true);
    const { error: dbError } = await supabase.from("announcements").insert({
      title,
      body,
      audience,
      author_id: authorProfileId,
      updated_by: authorProfileId,
    });
    setBusy(false);
    if (dbError) {
      setError(`Could not post: ${dbError.message}`);
      return;
    }
    formEl.reset();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <label className="field-label" htmlFor="an-title">Title *</label>
        <input className="field-input" id="an-title" name="title" required maxLength={200} />
      </div>
      <div>
        <label className="field-label" htmlFor="an-body">Text *</label>
        <textarea className="field-input" id="an-body" name="body" rows={4} required maxLength={5000} />
      </div>
      <fieldset>
        <legend className="field-label">Who should see it?</legend>
        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 font-ui text-sm text-ink">
            <input type="radio" name="audience" value="internal" defaultChecked />
            Internal — members only
          </label>
          <label className="flex items-center gap-2 font-ui text-sm text-ink">
            <input type="radio" name="audience" value="public" />
            Public — also on the website&rsquo;s News page
          </label>
        </div>
      </fieldset>

      {error && (
        <p role="alert"
          className="rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy}
        className="rounded-md bg-ochre px-6 py-2.5 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60">
        {busy ? "Posting…" : "Post announcement"}
      </button>
    </form>
  );
}

/** One notice; admin/Steward can edit in place or take it down. */
export function AnnouncementItem({
  announcement,
  canManage,
  editorProfileId,
}: {
  announcement: Announcement;
  canManage: boolean;
  editorProfileId: string | null;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const date = new Date(announcement.published_at).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const body = String(form.get("body") ?? "").trim();
    const audience = form.get("audience") === "public" ? "public" : "internal";
    if (!title || !body) {
      setError("A notice needs both a title and its text.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase
      .from("announcements")
      .update({ title, body, audience, updated_by: editorProfileId })
      .eq("id", announcement.id);
    setBusy(false);
    if (dbError) {
      setError(`Could not save: ${dbError.message}`);
      return;
    }
    setEditing(false);
    router.refresh();
  }

  async function onTakeDown() {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: dbError } = await supabase
      .from("announcements")
      .update({ deleted_at: new Date().toISOString(), updated_by: editorProfileId })
      .eq("id", announcement.id);
    setBusy(false);
    if (dbError) {
      setError(`Could not take down: ${dbError.message}`);
      return;
    }
    router.refresh();
  }

  return (
    <li className="rounded-lg border border-line bg-paper-panel p-6">
      {editing ? (
        <form onSubmit={onSave} className="space-y-4">
          <input className="field-input" name="title" defaultValue={announcement.title}
            maxLength={200} aria-label="Title" />
          <textarea className="field-input" name="body" rows={4}
            defaultValue={announcement.body} maxLength={5000} aria-label="Text" />
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 font-ui text-sm text-ink">
              <input type="radio" name="audience" value="internal"
                defaultChecked={announcement.audience === "internal"} />
              Internal
            </label>
            <label className="flex items-center gap-2 font-ui text-sm text-ink">
              <input type="radio" name="audience" value="public"
                defaultChecked={announcement.audience === "public"} />
              Public
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={busy}
              className="rounded-md bg-ochre px-5 py-2 font-ui text-sm font-semibold text-night disabled:opacity-60">
              {busy ? "Saving…" : "Save"}
            </button>
            <button type="button" disabled={busy} onClick={() => setEditing(false)}
              className="rounded-md border border-line px-5 py-2 font-ui text-sm text-ink-soft">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="font-display text-xl text-ink">{announcement.title}</h2>
            <p className="font-ui text-xs tabular-nums text-ink-soft">
              {date}
              <span
                className={`ml-2 rounded px-1.5 py-0.5 font-semibold ${
                  announcement.audience === "public"
                    ? "bg-ochre-faint text-ochre-text"
                    : "bg-paper-shade text-ink-soft"
                }`}
              >
                {announcement.audience}
              </span>
            </p>
          </div>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-soft">
            {announcement.body}
          </p>
          {canManage && (
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setEditing(true)}
                className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-ink-soft transition-colors hover:border-ochre hover:text-ink">
                Edit
              </button>
              <button type="button" disabled={busy} onClick={onTakeDown}
                className="rounded-md border border-line px-3 py-1.5 font-ui text-xs font-medium text-kumkum transition-colors hover:border-kumkum">
                {busy ? "…" : "Take down"}
              </button>
            </div>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="mt-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}
    </li>
  );
}
