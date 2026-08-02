import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow, HeroBackdrop } from "@/components/blocks";
import { SchemeManager } from "@/components/scholarship-schemes";
import { ScholarshipTracker } from "@/components/scholarship-tracker";
import {
  SCHOLARSHIP_STATUS_LABELS,
  daysUntil,
  type Profile,
  type ScholarshipApplication,
  type ScholarshipScheme,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ScholarshipsPage() {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="text-ink-soft">The members&rsquo; area is not connected yet.</p>
      </section>
    );
  }

  const canManage = session.canManageScholarships;

  const [schemesRes, appsRes, residentsRes] = await Promise.all([
    supabase.from("scholarship_schemes").select("*").order("deadline", { nullsFirst: false }),
    // RLS decides: the manager gets everyone's, a student only their own.
    supabase.from("scholarship_applications").select("*").order("updated_at", { ascending: false }),
    canManage
      ? supabase
          .from("profiles")
          .select("id, full_name")
          .eq("status", "resident")
          .is("deleted_at", null)
          .order("full_name")
      : Promise.resolve({ data: [] as Pick<Profile, "id" | "full_name">[] }),
  ]);

  const schemes = (schemesRes.data ?? []) as ScholarshipScheme[];
  const applications = (appsRes.data ?? []) as ScholarshipApplication[];
  const residents = (residentsRes.data ?? []) as Pick<Profile, "id" | "full_name">[];

  const schemeById = new Map(schemes.map((s) => [s.id, s]));
  const upcoming = schemes
    .filter((s) => s.active && s.deadline && daysUntil(s.deadline) >= 0)
    .slice(0, 6);

  // What this person has applied for (empty for the manager's view of
  // others — those appear in the tracker below).
  const mine = session.profile
    ? applications.filter((a) => a.profile_id === session.profile!.id)
    : [];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home12.jpg" position="center" />
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Scholarships</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            Every rupee a student is owed.
          </h1>
          <p className="mt-4 max-w-prose2 leading-relaxed text-moon/85">
            {canManage
              ? "Schemes, deadlines and where each resident's application stands."
              : "The schemes the Home tracks, and how your own applications are going."}
          </p>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-14">
          {/* ── Deadlines everyone should see ── */}
          <div>
            <Eyebrow>Deadlines coming up</Eyebrow>
            {upcoming.length === 0 ? (
              <p className="mt-4 leading-relaxed text-ink-soft">
                No deadlines ahead just now.
              </p>
            ) : (
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {upcoming.map((s) => {
                  const days = daysUntil(s.deadline!);
                  const urgent = days <= 7;
                  return (
                    <li
                      key={s.id}
                      className={`rounded-lg border bg-paper-panel p-5 ${
                        urgent ? "border-kumkum/40" : "border-line"
                      }`}
                    >
                      <p className="font-display text-lg text-ink">{s.name}</p>
                      {s.provider && (
                        <p className="font-ui text-sm text-ink-soft">{s.provider}</p>
                      )}
                      <p
                        className={`mt-2 font-ui text-sm font-semibold ${
                          urgent ? "text-kumkum" : "text-ochre-text"
                        }`}
                      >
                        {days === 0
                          ? "Last day is today"
                          : days === 1
                            ? "1 day left"
                            : `${days} days left`}
                        <span className="ml-2 font-normal tabular-nums text-ink-soft">
                          {new Date(s.deadline! + "T00:00:00").toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                          })}
                        </span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* ── My own applications ── */}
          {!canManage && (
            <div>
              <Eyebrow>My applications</Eyebrow>
              {mine.length === 0 ? (
                <p className="mt-4 leading-relaxed text-ink-soft">
                  The Scholarship Section Manager has not recorded any application
                  for you yet.
                </p>
              ) : (
                <ul className="mt-5 divide-y divide-line overflow-hidden rounded-lg border border-line">
                  {mine.map((a) => (
                    <li
                      key={a.id}
                      className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 bg-paper-panel px-5 py-3.5"
                    >
                      <span className="font-ui text-sm text-ink">
                        {schemeById.get(a.scheme_id)?.name ?? "Scheme"}
                      </span>
                      <span className="font-ui text-sm text-ink-soft">
                        {SCHOLARSHIP_STATUS_LABELS[a.status]}
                        {a.amount_received != null && ` · ₹${Number(a.amount_received)}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ── The manager's tools ── */}
          {canManage && (
            <>
              <ScholarshipTracker
                schemes={schemes}
                applications={applications}
                residents={residents}
                managerProfileId={session.profile?.id ?? null}
              />
              <SchemeManager
                schemes={schemes}
                managerProfileId={session.profile?.id ?? null}
              />
            </>
          )}

          {!canManage && (
            <div>
              <Eyebrow>All schemes the Home tracks</Eyebrow>
              <ul className="mt-5 space-y-3">
                {schemes.filter((s) => s.active).map((s) => (
                  <li key={s.id} className="rounded-lg border border-line bg-paper-panel p-5">
                    <p className="font-display text-lg text-ink">{s.name}</p>
                    <p className="mt-1 font-ui text-sm text-ink-soft">
                      {[s.provider, s.amount != null && `₹${Number(s.amount)}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {s.documents_needed && (
                      <p className="mt-2 font-ui text-sm text-ink-soft">
                        Documents: {s.documents_needed}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
