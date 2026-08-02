import type { Metadata } from "next";
import { site, timeline, values } from "@/content/site";
import { Reveal } from "@/components/motion";
import { Eyebrow, HeroBackdrop, PhotoSlot } from "@/components/blocks";

export const metadata: Metadata = {
  title: "About & History",
  description: `The story of ${site.name}, ${site.city} — giving free shelter to deserving students since ${site.founded}.`,
};

export default function AboutPage() {
  return (
    <>
      {/* ── Opening ───────────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home9.jpg" position="top" />
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>About the Home</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            {new Date().getFullYear() - site.founded} years old, and still free.
          </h1>
          <p className="mt-6 max-w-prose2 text-lg font-light leading-relaxed text-moon/85">
            {site.name} was founded in {site.founded}, when India was still nearly
            three decades from freedom. Its purpose has never changed: that a student
            with merit and without means should have a roof, food, and the company of
            others like him &mdash; at no cost, for as long as his education needs.
          </p>
        </div>
      </section>

      {/* ── Timeline ──────────────────────────────────────────────── */}
      <section className="container-page py-20 sm:py-24">
        <Reveal>
          <Eyebrow>The years</Eyebrow>
          <h2 className="mt-4 max-w-2xl font-display text-3xl leading-tight text-balance sm:text-4xl">
            From {site.founded} to today
          </h2>
          <p className="mt-4 max-w-prose2 leading-relaxed text-ink-soft">
            The milestones below marked <strong className="font-medium text-ink">[EDIT]</strong>{" "}
            are waiting for details from the Home&rsquo;s records &mdash; buildings,
            benefactors, jubilees, old boys. Edit them in{" "}
            <code className="rounded bg-paper-shade px-1.5 py-0.5 font-ui text-[0.85em]">
              src/content/site.ts
            </code>
            .
          </p>
        </Reveal>

        <ol className="mt-14 space-y-0 border-l-2 border-line pl-0">
          {timeline.map((item, i) => (
            <li key={item.year + item.title} className="relative pb-12 pl-8 last:pb-0 sm:pl-12">
              <span
                aria-hidden="true"
                className="absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-ochre bg-paper"
              />
              <Reveal delay={i * 80}>
                <p className="font-ui text-sm font-semibold tabular-nums text-ochre-text">
                  {item.year}
                </p>
                <h3 className="mt-1.5 font-display text-xl text-ink sm:text-2xl">{item.title}</h3>
                <p className="mt-3 max-w-prose2 leading-relaxed text-ink-soft">{item.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Mission & values ──────────────────────────────────────── */}
      <section className="border-y border-line bg-paper-shade/60">
        <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-[0.9fr,1.1fr] lg:gap-20">
          <Reveal>
            <Eyebrow>What we stand by</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance sm:text-4xl">
              Four things have held for a century.
            </h2>
            <div className="mt-8">
              <PhotoSlot caption="Add a photograph of the prayer hall or the founders here." />
            </div>
          </Reveal>
          <div className="space-y-px overflow-hidden rounded-lg border border-line bg-line">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 90}>
                <article className="bg-paper-panel p-6 sm:p-7">
                  <h3 className="font-display text-lg text-ink">{v.title}</h3>
                  <p className="mt-2.5 leading-relaxed text-ink-soft">{v.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Management ────────────────────────────────────────────── */}
      <section className="container-page py-20 sm:py-24">
        <Reveal>
          <div className="mx-auto max-w-3xl rounded-lg border border-line bg-paper-panel p-8 text-center sm:p-10">
            <Eyebrow>Trust & management</Eyebrow>
            <h2 className="mt-4 font-display text-2xl leading-snug text-balance sm:text-3xl">
              Guided by a committee, run by the residents
            </h2>
            <p className="mx-auto mt-4 max-w-prose2 leading-relaxed text-ink-soft">
              The Home is a non-profit institution overseen by its management
              committee, which admits students and safeguards the trust placed in the
              Home by its donors. [EDIT: add the trust&rsquo;s official name,
              registration details and committee introduction from the management
              here.]
            </p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
