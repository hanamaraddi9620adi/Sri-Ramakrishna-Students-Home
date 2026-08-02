import { notFound } from "next/navigation";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { AddItemForm, ExportCsvButton, ItemRow } from "@/components/register-tools";
import {
  POST_LABELS,
  turnDate,
  type Register,
  type RegisterEntry,
  type RegisterItem,
  type RegisterSlug,
} from "@/lib/types";

export const dynamic = "force-dynamic";

const SLUGS: RegisterSlug[] = ["donated", "store", "veg", "office"];

export default async function RegisterPage({ params }: { params: { slug: string } }) {
  if (!SLUGS.includes(params.slug as RegisterSlug)) notFound();
  const slug = params.slug as RegisterSlug;

  const session = await getSessionInfo();
  const supabase = getServerSupabase();
  if (!session || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="text-ink-soft">The members&rsquo; area is not connected yet.</p>
      </section>
    );
  }

  const { data: registerData } = await supabase
    .from("registers")
    .select("*")
    .eq("slug", slug)
    .maybeSingle<Register>();
  if (!registerData) notFound();

  const canManage =
    session.isAdmin || session.posts.includes(registerData.managed_by_post);

  const monthStart = turnDate().slice(0, 8) + "01";
  const [itemsRes, monthEntriesRes] = await Promise.all([
    supabase
      .from("register_items")
      .select("*")
      .eq("register_id", registerData.id)
      .order("item_name"),
    supabase
      .from("register_entries")
      .select("item_id, type, qty, register_items!inner(register_id)")
      .eq("register_items.register_id", registerData.id)
      .gte("entry_date", monthStart),
  ]);
  const items = (itemsRes.data ?? []) as RegisterItem[];
  const monthEntries = (monthEntriesRes.data ?? []) as unknown as Pick<
    RegisterEntry,
    "item_id" | "type" | "qty"
  >[];

  // Monthly in/out totals per item.
  const totals = new Map<string, { inQty: number; outQty: number }>();
  for (const e of monthEntries) {
    const t = totals.get(e.item_id) ?? { inQty: 0, outQty: 0 };
    if (e.type === "in") t.inQty += Number(e.qty);
    else t.outQty += Number(e.qty);
    totals.set(e.item_id, t);
  }
  const activeTotals = items.filter((i) => totals.has(i.id));

  const monthName = new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow dark>Registers · {registerData.name}</Eyebrow>
              <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
                {registerData.name} register.
              </h1>
              <p className="mt-3 font-ui text-sm text-moon/70">
                Kept by the {POST_LABELS[registerData.managed_by_post]}
                {canManage ? " — that's you." : "."}
              </p>
            </div>
            <ExportCsvButton
              registerName={registerData.name}
              items={items.map(({ id, item_name, unit }) => ({ id, item_name, unit }))}
            />
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-10">
          {items.length === 0 ? (
            <p className="leading-relaxed text-ink-soft">
              No items in this register yet.
              {canManage
                ? " Add the first one below."
                : ` The ${POST_LABELS[registerData.managed_by_post]} will add them.`}
            </p>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line">
              {items.map((item) => (
                <ItemRow key={item.id} item={item} slug={slug} canManage={canManage} />
              ))}
            </ul>
          )}

          {canManage && (
            <AddItemForm
              registerId={registerData.id}
              profileId={session.profile?.id ?? null}
            />
          )}

          <div>
            <Eyebrow>This month · {monthName}</Eyebrow>
            {activeTotals.length === 0 ? (
              <p className="mt-4 leading-relaxed text-ink-soft">
                No entries recorded this month yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-lg border border-line">
                <table className="w-full bg-paper-panel font-ui text-sm">
                  <thead>
                    <tr className="border-b border-line bg-paper-shade/60 text-left">
                      <th scope="col" className="px-4 py-2.5 font-semibold text-ink">Item</th>
                      <th scope="col" className="px-4 py-2.5 text-right font-semibold text-ink">In</th>
                      <th scope="col" className="px-4 py-2.5 text-right font-semibold text-ink">Out</th>
                      <th scope="col" className="px-4 py-2.5 text-right font-semibold text-ink">Now</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeTotals.map((i) => {
                      const t = totals.get(i.id)!;
                      return (
                        <tr key={i.id} className="border-b border-line last:border-0">
                          <td className="px-4 py-2 text-ink">
                            {i.item_name}
                            <span className="ml-1.5 text-xs text-ink-soft">({i.unit})</span>
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums text-ink-soft">
                            {t.inQty || "—"}
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums text-ink-soft">
                            {t.outQty || "—"}
                          </td>
                          <td className="px-4 py-2 text-right tabular-nums text-ink">
                            {Number(i.current_qty)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
