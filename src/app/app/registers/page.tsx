import Link from "next/link";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import {
  POST_LABELS,
  isLowStock,
  type Register,
  type RegisterItem,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RegistersPage() {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="text-ink-soft">The members&rsquo; area is not connected yet.</p>
      </section>
    );
  }

  const [registersRes, itemsRes] = await Promise.all([
    supabase.from("registers").select("*").order("name"),
    supabase.from("register_items").select("*"),
  ]);
  const registers = (registersRes.data ?? []) as Register[];
  const items = (itemsRes.data ?? []) as RegisterItem[];

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Registers</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            The Home&rsquo;s books.
          </h1>
          <p className="mt-4 max-w-prose2 leading-relaxed text-moon/85">
            Four registers, each kept by its post-holder — exactly like the
            paper ones, but the stock counts itself.
          </p>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        {registers.length === 0 ? (
          <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
            The registers are not set up yet — run{" "}
            <code className="rounded bg-paper-shade px-1.5 py-0.5">supabase/phase5.sql</code>{" "}
            once in the Supabase SQL Editor.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {registers.map((r) => {
              const own = items.filter((i) => i.register_id === r.id);
              const lowCount = own.filter(isLowStock).length;
              const managesIt =
                session.isAdmin || session.posts.includes(r.managed_by_post);
              return (
                <li key={r.id}>
                  <Link
                    href={`/app/registers/${r.slug}`}
                    className="block h-full rounded-lg border border-line bg-paper-panel p-6 transition-colors hover:border-ochre/50"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-display text-xl text-ink">{r.name}</p>
                      {lowCount > 0 && (
                        <span className="rounded bg-kumkum/10 px-2 py-0.5 font-ui text-xs font-semibold text-kumkum">
                          {lowCount} low
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-ui text-sm text-ink-soft">
                      Kept by the {POST_LABELS[r.managed_by_post]}
                      {managesIt && (
                        <span className="ml-2 rounded bg-ochre-faint px-1.5 py-0.5 text-xs font-semibold text-ochre-text">
                          you keep this
                        </span>
                      )}
                    </p>
                    <p className="mt-3 font-ui text-sm tabular-nums text-ink-soft">
                      {own.length} {own.length === 1 ? "item" : "items"}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
