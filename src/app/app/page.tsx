import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { DayOrder, Eyebrow, HeroBackdrop } from "@/components/blocks";
import { TurnDoneButton } from "@/components/turn-done-button";
import { fetchAssignments, type AssignmentRow } from "@/lib/turns";
import {
  POST_LABELS,
  academicYear,
  daysUntil,
  isLowStock,
  turnDate,
  type Announcement,
  type Register,
  type RegisterItem,
  type ScholarshipScheme,
} from "@/lib/types";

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

  // A committee member is not a resident: the dashboard would be a
  // page of empty boxes. Send them straight to their one module.
  if (session.isCommitteeOnly) {
    redirect("/app/admissions");
  }

  const { profile, assignments, canPostAnnouncements, isAdmin } = session;
  const year = academicYear();
  const myPostsThisYear = assignments.filter(
    (a) => a.academic_year === year && a.post !== "committee"
  );

  // Latest internal notices (RLS already filters what this person may see).
  let latest: Announcement[] = [];
  let todaysTurns: AssignmentRow[] = [];
  // Low-stock alerts, only for registers this person keeps (admin: all).
  let lowStock: { register: Register; item: RegisterItem }[] = [];
  let keepsARegister = false;
  let deadlines: ScholarshipScheme[] = [];
  let pendingAdmissions = 0;
  const supabase = getServerSupabase();
  if (supabase) {
    const today = turnDate();
    const [annRes, turns, registersRes, itemsRes, schemesRes, admissionsRes] = await Promise.all([
      supabase
        .from("announcements")
        .select("*")
        .is("deleted_at", null)
        .order("published_at", { ascending: false })
        .limit(5),
      fetchAssignments(supabase, today, today),
      supabase.from("registers").select("*"),
      supabase.from("register_items").select("*").not("low_stock_at", "is", null),
      supabase
        .from("scholarship_schemes")
        .select("*")
        .eq("active", true)
        .not("deadline", "is", null)
        .gte("deadline", today)
        .order("deadline")
        .limit(4),
      session.canReviewAdmissions
        ? supabase
            .from("admission_applications")
            .select("id", { count: "exact", head: true })
            .in("status", ["new", "shortlisted", "interview_scheduled"])
        : Promise.resolve({ count: 0 }),
    ]);
    latest = (annRes.data ?? []) as Announcement[];
    todaysTurns = turns;
    deadlines = (schemesRes.data ?? []) as ScholarshipScheme[];
    pendingAdmissions = (admissionsRes as { count: number | null }).count ?? 0;

    const registers = (registersRes.data ?? []) as Register[];
    const myRegisters = registers.filter(
      (r) => session.isAdmin || session.posts.includes(r.managed_by_post)
    );
    keepsARegister = myRegisters.length > 0;
    const byId = new Map(myRegisters.map((r) => [r.id, r]));
    for (const item of (itemsRes.data ?? []) as RegisterItem[]) {
      const register = byId.get(item.register_id);
      if (register && isLowStock(item)) lowStock.push({ register, item });
    }
  }

  const firstName = profile?.full_name.split(" ")[0] ?? "friend";

  return (
    <>
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home13.jpg" position="center" />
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

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {/* Today's turns — live since Phase 4 */}
          <div className="rounded-lg border border-line bg-paper-panel p-6">
            <div className="flex items-center justify-between gap-4">
              <Eyebrow>Today&rsquo;s turns</Eyebrow>
              <Link href="/app/turns" className="label text-ochre-text hover:underline">
                All turns
              </Link>
            </div>
            {todaysTurns.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {todaysTurns.map((a) => {
                  const mine = profile !== null && a.profile_id === profile.id;
                  return (
                    <li
                      key={a.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-md px-3 py-2 font-ui text-sm ${
                        mine ? "bg-ochre-faint" : ""
                      }`}
                    >
                      <span className="text-ink">
                        {a.turn_type?.name} —{" "}
                        <span className={mine ? "font-semibold text-ochre-text" : "text-ink-soft"}>
                          {a.profile?.full_name}
                          {mine && " (you)"}
                        </span>
                        {a.status === "done" && !mine && <span className="ml-1.5">✓</span>}
                      </span>
                      {mine && <TurnDoneButton assignmentId={a.id} status={a.status} />}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 leading-relaxed text-ink-soft">
                No turns allotted for today yet.
              </p>
            )}
          </div>
          {/* Low stock — only for the responsible post-holder / admin */}
          {keepsARegister && (
            <div className="rounded-lg border border-line bg-paper-panel p-6">
              <div className="flex items-center justify-between gap-4">
                <Eyebrow>Low stock</Eyebrow>
                <Link href="/app/registers" className="label text-ochre-text hover:underline">
                  Registers
                </Link>
              </div>
              {lowStock.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {lowStock.map(({ register, item }) => (
                    <li key={item.id} className="font-ui text-sm">
                      <Link
                        href={`/app/registers/${register.slug}`}
                        className="text-ink hover:underline"
                      >
                        <span className="mr-2 inline-block rounded bg-kumkum/10 px-1.5 py-0.5 text-xs font-semibold text-kumkum">
                          low
                        </span>
                        {item.item_name} — {Number(item.current_qty)} {item.unit} left
                        <span className="text-ink-soft"> · {register.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 leading-relaxed text-ink-soft">
                  Everything you keep is stocked above its warning level.
                </p>
              )}
            </div>
          )}
          {/* Scholarship deadlines — live since Phase 6 */}
          <div className="rounded-lg border border-line bg-paper-panel p-6">
            <div className="flex items-center justify-between gap-4">
              <Eyebrow>Scholarship deadlines</Eyebrow>
              <Link href="/app/scholarships" className="label text-ochre-text hover:underline">
                All schemes
              </Link>
            </div>
            {deadlines.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {deadlines.map((s) => {
                  const days = daysUntil(s.deadline!);
                  return (
                    <li key={s.id} className="font-ui text-sm">
                      <span className="text-ink">{s.name}</span>
                      <span
                        className={`ml-2 font-semibold ${
                          days <= 7 ? "text-kumkum" : "text-ochre-text"
                        }`}
                      >
                        {days === 0 ? "today" : days === 1 ? "1 day" : `${days} days`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 leading-relaxed text-ink-soft">
                No scholarship deadlines ahead.
              </p>
            )}
          </div>

          {/* Applications waiting — only for those who review them */}
          {session.canReviewAdmissions && (
            <div className="rounded-lg border border-line bg-paper-panel p-6">
              <div className="flex items-center justify-between gap-4">
                <Eyebrow>Admissions</Eyebrow>
                <Link href="/app/admissions" className="label text-ochre-text hover:underline">
                  The pipeline
                </Link>
              </div>
              <p className="mt-4 leading-relaxed text-ink-soft">
                {pendingAdmissions === 0
                  ? "No applications are waiting on the committee."
                  : `${pendingAdmissions} ${
                      pendingAdmissions === 1 ? "application is" : "applications are"
                    } waiting on the committee.`}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
