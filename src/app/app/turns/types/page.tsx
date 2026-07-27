import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { TurnTypeManager } from "@/components/turn-type-manager";
import type { TurnType } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TurnTypesPage() {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();
  const canManage =
    !!session && (session.isAdmin || session.posts.includes("tlp"));

  if (!canManage || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
          Only the Turn List Putter or the admin can manage turn types.
        </p>
      </section>
    );
  }

  const { data } = await supabase.from("turn_types").select("*").order("name");
  const types = (data ?? []) as TurnType[];

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Turns · types</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            The kinds of work.
          </h1>
          <p className="mt-4 max-w-prose2 leading-relaxed text-moon/85">
            Define each daily turn once — its name and how many residents it
            needs. Retire a turn by deactivating it; history is never deleted.
          </p>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <TurnTypeManager types={types} adminProfileId={session.profile?.id ?? null} />
        </div>
      </section>
    </>
  );
}
