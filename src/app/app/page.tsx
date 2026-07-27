import Link from "next/link";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { DayOrder, Eyebrow } from "@/components/blocks";
import { POST_LABELS, academicYear, type Announcement } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSessionInfo();

  // The middleware keeps logged-out visitors away; this only happens
  // if Supabase is not configured at all.
  if (!session) {
    return (
      <section className="container-page py-16">
        <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
          The members&rsquo; area is not connected to the database yet. Ask the
          website admin to configure the Supabase keys.
        </p>
      </section>
    );
  }

  const { profile, assignments, canPostAnnouncements, isAdmin } = session;
  const year = academicYear();
  const myPostsThisYear = assignments.filter(
    (a) => a.academic_year === year && a.post !== "committee"
  );

  // Latest internal notices (RLS already filters what this person may see).
  let latest: Announcement[] = [];
  const supabase = getServerSupabase();
  if (supabase) {
    const { data } = await supabase
      .from("announcements")
      .select("*")
      .is("deleted_at", null)
      .order("published_at", { ascending: false })
      .limit(5);
    latest = (data ?? []) as Announcement[];
  }

  const firstName = profile?.full_name.split(" ")[0] ?? "friend";

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-16">
          <Eyebrow dark>Members&rsquo; area · {year}</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] text-balance sm:text-4xl">
            Namaste, {firstName}.
          </h1>
          {!profile && (
            <p className="mt-4 max-w-prose2 leading-relaxed text-moon/85">
              Your login is not linked to a member profile yet. Ask the website
              admin to add you under Members.
            </p>
          )}
          <div className="mt-8">
            <DayOrder compact />
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* My posts this year */}
          <div className="rounded-lg border border-line bg-paper-panel p-6">
            <Eyebrow>My posts · {year}</Eyebrow>
            {myPostsThisYear.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {myPostsThisYear.map((a) => (
                  <li key={a.id} className="font-display text-lg text-ink">
                    {POST_LABELS[a.post]}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 leading-relaxed text-ink-soft">
                No post this year — the turns and the prayers are duty enough.
              </p>
            )}
            {isAdmin && (
              <p className="field-hint mt-4">
                You hold the website admin rights. Manage people under{" "}
                <Link className="text-ochre-text underline" href="/app/members">
                  Members
                </Link>
                .
              </p>
            )}
          </div>

          {/* Latest announcements */}
          <div className="rounded-lg border border-line bg-paper-panel p-6 lg:col-span-2">
            <div className="flex items-center justify-between gap-4">
              <Eyebrow>Latest announcements</Eyebrow>
              <Link href="/app/announcements" className="label text-ochre-text hover:underline">
                See all
              </Link>
            </div>
            {latest.length > 0 ? (
              <ul className="mt-4 divide-y divide-line">
                {latest.map((a) => (
                  <li key={a.id} className="py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p className="font-display text-lg text-ink">{a.title}</p>
                      <p className="font-ui text-xs tabular-nums text-ink-soft">
                        {new Date(a.published_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {a.audience === "public" && (
                          <span className="ml-2 rounded bg-ochre-faint px-1.5 py-0.5 font-semibold text-ochre-text">
                            public
                          </span>
                        )}
                      </p>
                    </div>
                    <p className="mt-1 line-clamp-2 leading-relaxed text-ink-soft">{a.body}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 leading-relaxed text-ink-soft">
                Nothing on the notice board yet.
                {canPostAnnouncements && " Post the first announcement."}
              </p>
            )}
          </div>
        </div>

        {/* Coming in later phases — clearly marked placeholders */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg border border-dashed border-line bg-paper-shade/60 p-6">
            <Eyebrow>Today&rsquo;s turns</Eyebrow>
            <p className="mt-3 leading-relaxed text-ink-soft">
              The turn list moves here in Phase 4 — today&rsquo;s allotment,
              your own turn highlighted, and the history.
            </p>
          </div>
          <div className="rounded-lg border border-dashed border-line bg-paper-shade/60 p-6">
            <Eyebrow>Scholarship deadlines</Eyebrow>
            <p className="mt-3 leading-relaxed text-ink-soft">
              Upcoming scholarship deadlines appear here in Phase 6, kept by the
              Scholarship Section Manager.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
