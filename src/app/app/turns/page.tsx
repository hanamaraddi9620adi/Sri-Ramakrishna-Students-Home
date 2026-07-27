import Link from "next/link";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { TurnDoneButton } from "@/components/turn-done-button";
import { turnDate } from "@/lib/types";
import {
  fetchAssignments,
  prettyDate,
  shiftDate,
  type AssignmentRow,
} from "@/lib/turns";

export const dynamic = "force-dynamic";

export default async function TurnsPage() {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="text-ink-soft">The members&rsquo; area is not connected yet.</p>
      </section>
    );
  }

  const today = turnDate();
  const canManage = session.isAdmin || session.posts.includes("tlp");
  const myProfileId = session.profile?.id ?? null;

  // Today, plus the rest of this week (today + 6 days).
  const weekEnd = shiftDate(today, 6);
  const assignments = await fetchAssignments(supabase, today, weekEnd);
  const todays = assignments.filter((a) => a.turn_date === today);
  const upcoming = assignments.filter((a) => a.turn_date !== today);

  // Group today's turns by turn type for a clean list.
  const byType = new Map<string, AssignmentRow[]>();
  for (const a of todays) {
    const key = a.turn_type?.name ?? "Turn";
    byType.set(key, [...(byType.get(key) ?? []), a]);
  }

  // Group upcoming by date.
  const byDate = new Map<string, AssignmentRow[]>();
  for (const a of upcoming) {
    byDate.set(a.turn_date, [...(byDate.get(a.turn_date) ?? []), a]);
  }

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow dark>Turns</Eyebrow>
              <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
                The day&rsquo;s work, shared.
              </h1>
              <p className="mt-3 font-ui text-sm text-moon/70">{prettyDate(today)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/app/turns/history"
                className="label rounded-md border border-night-line px-4 py-2.5 text-moon/80 transition-colors hover:text-moon"
              >
                History & fairness
              </Link>
              {canManage && (
                <>
                  <Link
                    href="/app/turns/types"
                    className="label rounded-md border border-night-line px-4 py-2.5 text-moon/80 transition-colors hover:text-moon"
                  >
                    Turn types
                  </Link>
                  <Link
                    href="/app/turns/allot"
                    className="label rounded-md bg-ochre px-4 py-2.5 text-night transition-colors hover:bg-[#e9a640]"
                  >
                    Allot a day
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-12">
          <div>
            <Eyebrow>Today&rsquo;s turns</Eyebrow>
            {byType.size === 0 ? (
              <p className="mt-4 leading-relaxed text-ink-soft">
                No turns allotted for today
                {canManage ? " — allot the day when ready." : " yet."}
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {Array.from(byType.entries()).map(([typeName, rows]) => (
                  <li key={typeName} className="rounded-lg border border-line bg-paper-panel p-5">
                    <p className="font-display text-lg text-ink">{typeName}</p>
                    <ul className="mt-3 space-y-2">
                      {rows.map((a) => {
                        const mine = myProfileId !== null && a.profile_id === myProfileId;
                        return (
                          <li
                            key={a.id}
                            className={`flex flex-wrap items-center justify-between gap-2 rounded-md px-3 py-2 ${
                              mine ? "bg-ochre-faint" : ""
                            }`}
                          >
                            <span className="font-ui text-sm text-ink">
                              {a.profile?.full_name ?? "—"}
                              {mine && (
                                <span className="ml-2 font-semibold text-ochre-text">
                                  · your turn
                                </span>
                              )}
                              {a.status === "done" && !mine && (
                                <span className="ml-2 text-ink-soft">✓ done</span>
                              )}
                            </span>
                            {mine && (
                              <TurnDoneButton assignmentId={a.id} status={a.status} />
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <Eyebrow>Rest of the week</Eyebrow>
            {byDate.size === 0 ? (
              <p className="mt-4 leading-relaxed text-ink-soft">
                Nothing allotted beyond today yet.
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {Array.from(byDate.entries()).map(([date, rows]) => (
                  <li key={date} className="rounded-lg border border-line bg-paper-panel p-5">
                    <p className="font-ui text-sm font-semibold text-ochre-text">
                      {prettyDate(date)}
                    </p>
                    <ul className="mt-2 space-y-1">
                      {rows.map((a) => {
                        const mine = myProfileId !== null && a.profile_id === myProfileId;
                        return (
                          <li key={a.id} className="font-ui text-sm text-ink-soft">
                            <span className="text-ink">{a.turn_type?.name}</span> —{" "}
                            <span className={mine ? "font-semibold text-ochre-text" : ""}>
                              {a.profile?.full_name}
                              {mine && " (you)"}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
