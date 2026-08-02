import type { Metadata } from "next";
import { courses, posts, site } from "@/content/site";
import { Reveal } from "@/components/motion";
import { DayOrder, Eyebrow, HeroBackdrop, PhotoSlot } from "@/components/blocks";

export const metadata: Metadata = {
  title: "Life at the Home",
  description: `Daily life at ${site.name}: morning prayer at 6:00, the seven student posts, and the turn system that runs the Home.`,
};

export default function LifePage() {
  return (
    <>
      {/* ── Opening: the bell ─────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home16.jpg" position="center" />
        <div className="container-page py-16 sm:py-20">
          <div className="max-w-3xl">
            <Eyebrow dark>Life at the Home</Eyebrow>
            <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
              The day begins at 5:55, with a bell.
            </h1>
            <p className="mt-6 max-w-prose2 text-lg font-light leading-relaxed text-moon/85">
              Five minutes later, the second bell rings and the Home gathers for
              morning prayer and a reading from the Bhagavad Gita. The evening mirrors
              it &mdash; first bell at 6:55, prayer from 7:00 to about 7:30 &mdash;
              and then everyone sits down to dinner together. It has been this way for
              generations.
            </p>
          </div>
          <div className="mt-10">
            <Reveal>
              <DayOrder />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── The posts ─────────────────────────────────────────────── */}
      <section className="container-page py-20 sm:py-24">
        <Reveal>
          <Eyebrow>Self-governance</Eyebrow>
          <h2 className="mt-4 max-w-2xl font-display text-3xl leading-tight text-balance sm:text-4xl">
            Seven posts, held by students, handed over every year.
          </h2>
          <p className="mt-4 max-w-prose2 leading-relaxed text-ink-soft">
            There is no warden and no hired administration. Each year the
            responsibility of running the Home passes to its final-year residents, who
            hold these posts and keep its registers.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => (
            <Reveal key={p.name} delay={i * 70} className="h-full">
              <article className="flex h-full flex-col bg-paper-panel p-6 sm:p-7">
                <h3 className="font-display text-lg text-ink">{p.name}</h3>
                <p className="mt-2.5 text-[0.95rem] leading-relaxed text-ink-soft">{p.role}</p>
              </article>
            </Reveal>
          ))}
          {/* Filler cells keep the grid rectangular: 7+1=8 at 2 cols (sm), 7+2=9 at 3 cols (lg) */}
          <div aria-hidden="true" className="hidden bg-paper-shade/70 sm:block" />
          <div aria-hidden="true" className="hidden bg-paper-shade/70 lg:block" />
        </div>
      </section>

      {/* ── The turn system ───────────────────────────────────────── */}
      <section className="border-y border-line bg-paper-shade/60">
        <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <Eyebrow>The turns</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance sm:text-4xl">
              Every day, every resident has a turn.
            </h2>
            <div className="mt-6 space-y-5 leading-relaxed text-ink-soft">
              <p>
                The daily works of the Home are shared by everyone who lives in it.
                Each day the <strong className="font-medium text-ink">Turn List
                Putter (TLP)</strong> allots the turns &mdash; the day&rsquo;s duties
                &mdash; among the residents, and each one does the work that falls to
                him.
              </p>
              <p>
                It is the Home&rsquo;s oldest lesson: a place that gives you
                everything free is kept alive by what you give back to it.
              </p>
            </div>
          </Reveal>
          <Reveal delay={120} className="self-center">
            <PhotoSlot caption="Add a photograph of residents at work or at dinner here." />
          </Reveal>
        </div>
      </section>

      {/* ── Who lives here ────────────────────────────────────────── */}
      <section className="container-page py-20 sm:py-24">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>The residents</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance sm:text-4xl">
              One roof, many paths of study.
            </h2>
            <p className="mx-auto mt-5 max-w-prose2 text-lg font-light leading-relaxed text-ink-soft">
              Around fifty students live in the Home at a time, attending colleges
              across Bengaluru.
            </p>
            <ul className="mt-8 flex flex-wrap justify-center gap-2.5">
              {courses.map((c) => (
                <li
                  key={c}
                  className="rounded-full border border-line bg-paper-panel px-4 py-1.5 font-ui text-sm text-ink-soft"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>
    </>
  );
}
