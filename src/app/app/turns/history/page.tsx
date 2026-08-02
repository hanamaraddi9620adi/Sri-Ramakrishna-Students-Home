import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { turnDate, type Profile } from "@/lib/types";
import {
  fetchAssignments,
  prettyDate,
  shiftDate,
  type AssignmentRow,
} from "@/lib/turns";

export const dynamic = "force-dynamic";

export default async function TurnsHistoryPage() {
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
  const monthStart = today.slice(0, 8) + "01"; // first day of this month
  const from = shiftDate(today, -30);

  const [history, monthRowsRes, residentsRes] = await Promise.all([
    fetchAssignments(supabase, from, today),
    supabase
      .from("turn_assignments")
      .select("profile_id, status")
      .gte("turn_date", monthStart)
      .lte("turn_date", today),
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("status", "resident")
      .is("deleted_at", null)
      .order("full_name"),
  ]);

  // ── Fairness: turns per member this month ──
  const counts = new Map<string, number>();
  for (const row of monthRowsRes.data ?? []) {
    counts.set(row.profile_id, (counts.get(row.profile_id) ?? 0) + 1);
  }
  const residents = (residentsRes.data ?? []) as Pick<Profile, "id" | "full_name">[];
  const fairness = residents
    .map((r) => ({ name: r.full_name, count: counts.get(r.id) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  // ── History grouped by date, newest first ──
  const byDate = new Map<string, AssignmentRow[]>();
  for (const a of history) {
    byDate.set(a.turn_date, [...(byDate.get(a.turn_date) ?? []), a]);
  }
  const dates = Array.from(byDate.keys()).sort((a, b) => (a < b ? 1 : -1));

  const monthName = new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Turns · history</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            Who did what — in the open.
          </h1>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-12">
          <div>
            <Eyebrow>Turns per member · {monthName}</Eyebrow>
            <p className="field-hint mb-4 mt-2">
              The whole point of the list is fairness — this table lets it
              speak for itself.
            </p>
            {fairness.length === 0 ? (
              <p className="leading-relaxed text-ink-soft">No residents yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-line">
                <table className="w-full bg-paper-panel font-ui text-sm">
                  <thead>
                    <tr className="border-b border-line bg-paper-shade/60 text-left">
                      <th scope="col" className="px-4 py-2.5 font-semibold text-ink">
                        Member
                      </th>
                      <th scope="col" className="px-4 py-2.5 text-right font-semibold text-ink">
                        Turns this month
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {fairness.map((f) => (
                      <tr key={f.name} className="border-b border-line last:border-0">
                        <td className="px-4 py-2 text-ink">{f.name}</td>
                        <td className="px-4 py-2 text-right tabular-nums text-ink-soft">
                          {f.count}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            <Eyebrow>Last 30 days</Eyebrow>
            {dates.length === 0 ? (
              <p className="mt-4 leading-relaxed text-ink-soft">
                No turns recorded in the last 30 days.
              </p>
            ) : (
              <ul className="mt-5 space-y-3">
                {dates.map((date) => (
                  <li key={date} className="rounded-lg border border-line bg-paper-panel p-5">
                    <p className="font-ui text-sm font-semibold text-ochre-text">
                      {prettyDate(date)}
                    </p>
                    <ul className="mt-2 space-y-1">
                      {(byDate.get(date) ?? []).map((a) => (
                        <li key={a.id} className="font-ui text-sm text-ink-soft">
                          <span className="text-ink">{a.turn_type?.name}</span> —{" "}
                          {a.profile?.full_name}
                          {a.status === "done" && <span className="ml-1.5">✓</span>}
                        </li>
                      ))}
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
