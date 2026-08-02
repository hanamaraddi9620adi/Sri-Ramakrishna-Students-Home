"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase-browser";

export type AccessRequestRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  relation: "resident" | "alumnus" | "committee" | "other";
  message: string | null;
  created_at: string;
};

const RELATION_LABELS: Record<AccessRequestRow["relation"], string> = {
  resident: "Present resident",
  alumnus: "Old boarder",
  committee: "Committee member",
  other: "Connected to the Home",
};

/**
 * Steward / Collector / admin: decide pending access requests.
 * Approving creates the member profile; the login invitation is then
 * sent from the Supabase dashboard by the admin.
 */
export function AccessRequests({
  requests,
  reviewerProfileId,
}: {
  requests: AccessRequestRow[];
  reviewerProfileId: string | null;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [approvedEmail, setApprovedEmail] = useState<string | null>(null);

  async function decide(req: AccessRequestRow, decision: "approved" | "rejected") {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusyId(req.id);
    setError(null);

    if (decision === "approved") {
      // 'other' has no clean profile status — treat as alumnus; the
      // admin can refine details afterwards on the member's page.
      const status = req.relation === "other" ? "alumnus" : req.relation;
      const { error: insertError } = await supabase.from("profiles").insert({
        email: req.email,
        full_name: req.full_name,
        phone: req.phone,
        status,
        created_by: reviewerProfileId,
        updated_by: reviewerProfileId,
      });
      if (insertError && insertError.code !== "23505") {
        // 23505 = a profile with this email already exists: fine,
        // the request is then just marked approved.
        setBusyId(null);
        setError(`Could not create the profile: ${insertError.message}`);
        return;
      }
    }

    const { error: updateError } = await supabase
      .from("access_requests")
      .update({
        status: decision,
        decided_by: reviewerProfileId,
        decided_at: new Date().toISOString(),
      })
      .eq("id", req.id);
    setBusyId(null);
    if (updateError) {
      setError(`Could not save the decision: ${updateError.message}`);
      return;
    }
    if (decision === "approved") setApprovedEmail(req.email);
    router.refresh();
  }

  return (
    <div>
      {approvedEmail && (
        <p className="mb-4 rounded-md border border-ochre/40 bg-ochre-faint px-4 py-3 font-ui text-sm text-ink">
          Profile created for <strong>{approvedEmail}</strong>. Last step: the
          website admin sends the login invite from the Supabase dashboard —
          Authentication → Users → Invite user → this email.
        </p>
      )}
      <ul className="space-y-4">
        {requests.map((req) => (
          <li key={req.id} className="rounded-lg border border-line bg-paper-panel p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="font-display text-lg text-ink">{req.full_name}</p>
              <p className="font-ui text-xs tabular-nums text-ink-soft">
                {new Date(req.created_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
            <p className="mt-1 font-ui text-sm text-ink-soft">
              {RELATION_LABELS[req.relation]} · {req.email}
              {req.phone && ` · ${req.phone}`}
            </p>
            {req.message && (
              <p className="mt-2 rounded-md bg-paper-shade/60 px-3 py-2 font-ui text-sm leading-relaxed text-ink-soft">
                &ldquo;{req.message}&rdquo;
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={busyId === req.id}
                onClick={() => decide(req, "approved")}
                className="rounded-md bg-ochre px-4 py-2 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640] disabled:cursor-wait disabled:opacity-60"
              >
                {busyId === req.id ? "…" : "Approve"}
              </button>
              <button
                type="button"
                disabled={busyId === req.id}
                onClick={() => decide(req, "rejected")}
                className="rounded-md border border-line px-4 py-2 font-ui text-sm font-medium text-ink-soft transition-colors hover:border-kumkum hover:text-kumkum disabled:opacity-60"
              >
                Reject
              </button>
            </div>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert"
          className="mt-4 rounded-md border border-kumkum/40 bg-kumkum/5 px-4 py-3 font-ui text-sm text-kumkum">
          {error}
        </p>
      )}
    </div>
  );
}
