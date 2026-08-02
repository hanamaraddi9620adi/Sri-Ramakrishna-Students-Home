import type { Metadata } from "next";
import { news, site } from "@/content/site";
import { getSupabase } from "@/lib/supabase";
import { Reveal } from "@/components/motion";
import { Eyebrow, HeroBackdrop } from "@/components/blocks";

export const metadata: Metadata = {
  title: "News & Announcements",
  description: `News, notices and announcements from ${site.name}, ${site.city}.`,
};

/** Re-check the database for new public announcements every 5 minutes. */
export const revalidate = 300;

type NewsItem = { date: string; title: string; text: string };

/**
 * Public announcements now come from the database (posted by the
 * admin or Steward in the members' area). If the database is empty
 * or unreachable, the hand-written items in src/content/site.ts
 * still keep the page alive — the page never breaks.
 */
async function getItems(): Promise<NewsItem[]> {
  const supabase = getSupabase();
  if (!supabase) return news;
  try {
    const { data, error } = await supabase
      .from("announcements")
      .select("title, body, published_at")
      .eq("audience", "public")
      .is("deleted_at", null)
      .order("published_at", { ascending: false })
      .limit(50);
    if (error || !data || data.length === 0) return news;
    return data.map((a) => ({
      date: new Date(a.published_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      title: a.title,
      text: a.body,
    }));
  } catch {
    return news;
  }
}

export default async function NewsPage() {
  const items = await getItems();

  return (
    <>
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home10.jpg" position="center" />
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>News & announcements</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            From the Home&rsquo;s notice board.
          </h1>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-px overflow-hidden rounded-lg border border-line bg-line">
          {items.map((item, i) => (
            <Reveal key={item.title + item.date} delay={i * 70}>
              <article className="bg-paper-panel p-7 sm:p-8">
                <p className="font-ui text-sm font-semibold tabular-nums text-ochre-text">
                  {item.date}
                </p>
                <h2 className="mt-2 font-display text-xl text-ink sm:text-2xl">{item.title}</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-soft">
                  {item.text}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-3xl font-ui text-xs text-ink-soft">
          Notices marked public in the members&rsquo; area appear here within a
          few minutes.
        </p>
      </section>
    </>
  );
}
