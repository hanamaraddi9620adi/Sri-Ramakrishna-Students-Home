import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { EntryDeleteButton } from "@/components/entry-delete-button";
import { isLowStock, type RegisterItem } from "@/lib/types";

export const dynamic = "force-dynamic";

type EntryWithName = {
  id: string;
  entry_date: string;
  type: "in" | "out";
  qty: number;
  donor_name: string | null;
  notes: string | null;
  entered_by_profile: { full_name: string } | null;
};

export default async function ItemHistoryPage({
  params,
}: {
  params: { slug: string; itemId: string };
}) {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();
  if (!session || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="text-ink-soft">The members&rsquo; area is not connected yet.</p>
      </section>
    );
  }

  const { data: item } = await supabase
    .from("register_items")
    .select("*")
    .eq("id", params.itemId)
    .maybeSingle<RegisterItem>();
  if (!item) notFound();

  const { data: entriesData } = await supabase
    .from("register_entries")
    .select(
      "id, entry_date, type, qty, donor_name, notes, entered_by_profile:profiles(full_name)"
    )
    .eq("item_id", item.id)
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(500);
  const entries = (entriesData ?? []) as unknown as EntryWithName[];

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Registers · history</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            {item.item_name}
          </h1>
          <p className="mt-3 font-ui text-sm tabular-nums text-moon/70">
            Current stock: {Number(item.current_qty)} {item.unit}
            {isLowStock(item) && (
              <span className="ml-2 rounded bg-kumkum/20 px-1.5 py-0.5 text-xs font-semibold text-[#f0b6ae]">
                low stock
              </span>
            )}
          </p>
          <Link
            href={`/app/registers/${params.slug}`}
            className="label mt-5 inline-block rounded-md border border-night-line px-4 py-2.5 text-moon/80 transition-colors hover:text-moon"
          >
            ← Back to the register
          </Link>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          {entries.length === 0 ? (
            <p className="leading-relaxed text-ink-soft">No entries for this item yet.</p>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
              {entries.map((e) => (
                <li key={e.id} className="bg-paper-panel px-5 py-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p className="font-ui text-sm text-ink">
                      <span
                        className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${
                          e.type === "in"
                            ? "bg-ochre-faint text-ochre-text"
                            : "bg-paper-shade text-ink-soft"
                        }`}
                      >
                        {e.type === "in" ? "IN" : "OUT"}
                      </span>
                      <span className="tabular-nums">
                        {Number(e.qty)} {item.unit}
                      </span>
                      {e.donor_name && (
                        <span className="text-ink-soft"> · from {e.donor_name}</span>
                      )}
                    </p>
                    <p className="font-ui text-xs tabular-nums text-ink-soft">
                      {new Date(e.entry_date + "T00:00:00").toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                      {e.entered_by_profile && ` · ${e.entered_by_profile.full_name}`}
                    </p>
                  </div>
                  {e.notes && (
                    <p className="mt-1 font-ui text-sm text-ink-soft">{e.notes}</p>
                  )}
                  {session.isAdmin && (
                    <div className="mt-2">
                      <EntryDeleteButton entryId={e.id} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="field-hint mt-4">
            Entries are never edited — a mistake is corrected by a new adjusting
            entry, exactly as in the paper register.
            {session.isAdmin &&
              " As admin you may delete a truly wrong entry; the stock adjusts itself."}
          </p>
        </div>
      </section>
    </>
  );
}
