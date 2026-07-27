import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { TurnAllotment } from "@/components/turn-allotment";
import { fetchAssignments, prettyDate, shiftDate } from "@/lib/turns";
import { turnDate, type Profile, type TurnType } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AllotPage({
  searchParams,
}: {
  searchParams: { date?: string };
}) {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();
  const canManage =
    !!session && (session.isAdmin || session.posts.includes("tlp"));

  if (!canManage || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
          Only the Turn List Putter or the admin can allot turns.
        </p>
      </section>
    );
  }

  const today = turnDate();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.date ?? "")
    ? (searchParams.date as string)
    : today;

  const [typesRes, residentsRes, existing, history] = await Promise.all([
    supabase.from("turn_types").select("*").eq("active", true).order("name"),
    supabase
      .from("profiles")
      .select("id, full_name")
      .eq("status", "resident")
      .is("deleted_at", null)
      .order("full_name"),
    fetchAssignments(supabase, date, date),
    // Last 30 days before the chosen date — the fairness memory.
    fetchAssignments(supabase, shiftDate(date, -30), shiftDate(date, -1)),
  ]);

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Turns · allot</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            Allot {prettyDate(date)}.
          </h1>
          <form className="mt-5 flex items-end gap-3" action="/app/turns/allot" method="get">
            <div>
              <label className="field-label !text-moon/80" htmlFor="allot-date">
                Pick another day
              </label>
              <input
                className="field-input w-44 !bg-night-soft !text-moon"
                id="allot-date"
                type="date"
                name="date"
                defaultValue={date}
              />
            </div>
            <button
              type="submit"
              className="label rounded-md border border-night-line px-4 py-3 text-moon/80 transition-colors hover:text-moon"
            >
              Go
            </button>
          </form>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <TurnAllotment
            date={date}
            types={(typesRes.data ?? []) as TurnType[]}
            residents={(residentsRes.data ?? []) as Pick<Profile, "id" | "full_name">[]}
            existing={existing}
            history={history}
            tlpProfileId={session.profile?.id ?? null}
          />
        </div>
      </section>
    </>
  );
}
