import type { Metadata } from "next";
import { news, site } from "@/content/site";
import { Reveal } from "@/components/motion";
import { Eyebrow } from "@/components/blocks";

export const metadata: Metadata = {
  title: "News & Announcements",
  description: `News, notices and announcements from ${site.name}, ${site.city}.`,
};

export default function NewsPage() {
  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>News & announcements</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            From the Home&rsquo;s notice board.
          </h1>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-px overflow-hidden rounded-lg border border-line bg-line">
          {news.map((item, i) => (
            <Reveal key={item.title} delay={i * 70}>
              <article className="bg-paper-panel p-7 sm:p-8">
                <p className="font-ui text-sm font-semibold tabular-nums text-ochre-text">
                  {item.date}
                </p>
                <h2 className="mt-2 font-display text-xl text-ink sm:text-2xl">{item.title}</h2>
                <p className="mt-3 leading-relaxed text-ink-soft">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-3xl font-ui text-xs text-ink-soft">
          To publish a notice here, add it to <code className="rounded bg-paper-shade px-1.5 py-0.5">src/content/site.ts</code> and push — the site redeploys itself.
        </p>
      </section>
    </>
  );
}
