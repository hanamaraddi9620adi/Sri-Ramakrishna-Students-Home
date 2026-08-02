import Image from "next/image";
import Link from "next/link";
import { photos, site, stats, values } from "@/content/site";
import { Counter, Reveal } from "@/components/motion";
import { ParallaxPhoto } from "@/components/photo-motion";
import { DayOrder, Eyebrow } from "@/components/blocks";

export default function HomePage() {
  return (
    <>
      {/* ── Hero: the Home itself, behind the pre-dawn night ──────── */}
      <section className="relative isolate overflow-hidden bg-night text-moon">
        {/* The photograph, drifting slowly as the page scrolls */}
        <div className="absolute inset-0 -z-10">
          <ParallaxPhoto
            src={photos.hero.src}
            alt={photos.hero.alt}
            className="absolute inset-0"
          />
          {/* Night wash: keeps the type readable over any photograph */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-night via-night/95 to-night/70 lg:to-night/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-night/60"
          />
        </div>

        <div className="container-page pb-12 pt-20 sm:pt-28 lg:pt-32">
          <div className="max-w-2xl animate-rise">
            <Eyebrow dark>
              {site.city} · Established {site.founded} · Non-profit
            </Eyebrow>
            <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance drop-shadow-sm sm:text-5xl lg:text-[3.4rem]">
              A <em className="text-ochre not-italic">free</em> home for deserving
              students, since {site.founded}.
            </h1>
            <p className="mt-6 max-w-prose2 text-lg font-light leading-relaxed text-moon/90">
              Before India&rsquo;s independence, this Home opened its doors in Bengaluru
              with one promise: a meritorious student should never lose their education
              because their family cannot afford the city. More than a century later,
              boarding and lodging still cost a resident nothing &mdash; and the
              residents themselves run the Home.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/about"
                className="rounded-md bg-ochre px-6 py-3 font-ui text-sm font-semibold text-night shadow-lg shadow-black/20 transition-all hover:bg-[#e9a640] hover:shadow-xl"
              >
                Our story since {site.founded}
              </Link>
              <Link
                href="/admissions"
                className="rounded-md border border-moon/25 bg-night/40 px-6 py-3 font-ui text-sm font-semibold text-moon backdrop-blur-sm transition-colors hover:border-ochre/60 hover:text-ochre"
              >
                Seek admission
              </Link>
            </div>
          </div>
        </div>

        {/* Signature: the Order of the Day */}
        <div className="container-page pb-14 pt-8">
          <Reveal delay={250}>
            <div className="backdrop-blur-sm">
              <DayOrder compact />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Stats band ────────────────────────────────────────────── */}
      <section aria-label="The Home in numbers" className="border-b border-line bg-paper-panel">
        <div className="container-page grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="px-2 py-8 text-center sm:py-10">
              <p className="font-display text-3xl text-ink sm:text-4xl">
                <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
              </p>
              <p className="label mt-2 text-ink-soft">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── What the Home is ──────────────────────────────────────── */}
      <section className="container-page py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.9fr,1.1fr] lg:gap-20">
          <Reveal>
            <Eyebrow>Not a hostel — a Home</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance sm:text-4xl">
              Everyone here calls it the Home. Because that is what it is.
            </h2>
            <figure className="group mt-8 overflow-hidden rounded-lg border border-line">
              <Image
                src={photos.entrance.src}
                alt={photos.entrance.alt}
                width={720}
                height={1454}
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="h-64 w-full object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-105 sm:h-80"
              />
              <figcaption className="border-t border-line bg-paper-panel px-4 py-2.5 font-ui text-xs text-ink-soft">
                The entrance on Jain Temple Street, and the rangoli drawn at its door.
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={120}>
            <div className="space-y-5 text-lg font-light leading-relaxed text-ink-soft">
              <p>
                In one of India&rsquo;s most expensive cities, the Home gives free
                boarding and lodging to students of merit from economically weaker
                families &mdash; engineering, MBA, MCA, BCA and other paths of study.
              </p>
              <p>
                There are no fees, and there is no staff running the residents&rsquo;
                lives for them. The students hold the posts, keep the registers, share
                the daily work, and hand the Home over &mdash; a little better &mdash;
                to the batch after them. It has worked this way for over a hundred
                years.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 90} className="h-full">
              <article className="h-full bg-paper-panel p-6 sm:p-7">
                <h3 className="font-display text-lg text-ink">{v.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{v.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Two doors: story & daily life ─────────────────────────── */}
      <section className="border-y border-line bg-paper-shade/60">
        <div className="container-page grid gap-6 py-16 sm:py-20 lg:grid-cols-2">
          <Reveal className="h-full">
            <Link
              href="/about"
              className="group flex h-full flex-col justify-between rounded-lg border border-line bg-paper-panel p-8 transition-colors hover:border-ochre/60"
            >
              <div>
                <Eyebrow>Since {site.founded}</Eyebrow>
                <h2 className="mt-4 font-display text-2xl leading-snug text-balance sm:text-3xl">
                  A story that began before Independence
                </h2>
                <p className="mt-4 max-w-prose2 leading-relaxed text-ink-soft">
                  How a small act of goodwill in {site.founded} became a century of free
                  shelter for students &mdash; and why it endures.
                </p>
              </div>
              <span className="label mt-8 inline-flex items-center gap-2 text-ochre-text">
                Read the history
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          </Reveal>

          <Reveal delay={120} className="h-full">
            <Link
              href="/life"
              className="group flex h-full flex-col justify-between rounded-lg border border-line bg-paper-panel p-8 transition-colors hover:border-ochre/60"
            >
              <div>
                <Eyebrow>First bell 5:55</Eyebrow>
                <h2 className="mt-4 font-display text-2xl leading-snug text-balance sm:text-3xl">
                  A day in the Home, from bell to bell
                </h2>
                <p className="mt-4 max-w-prose2 leading-relaxed text-ink-soft">
                  Morning prayer with the Bhagavad Gita, the seven posts, the turn
                  system &mdash; how fifty students run a household together.
                </p>
              </div>
              <span className="label mt-8 inline-flex items-center gap-2 text-ochre-text">
                See daily life
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── Support ───────────────────────────────────────────────── */}
      <section className="container-page py-20 sm:py-24">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>For well-wishers</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance sm:text-4xl">
              The Home has always run on goodwill.
            </h2>
            <p className="mx-auto mt-5 max-w-prose2 text-lg font-light leading-relaxed text-ink-soft">
              Every meal, every bed and every register in the Home is sustained by
              donors and old boys — in money and in kind, from a bag of rice to a
              student&rsquo;s whole year. If the Home&rsquo;s work speaks to you,
              there is a place for you in that circle.
            </p>
            <div className="mt-8">
              <Link
                href="/donate"
                className="rounded-md bg-ochre px-6 py-3 font-ui text-sm font-semibold text-night transition-colors hover:bg-[#e9a640]"
              >
                Ways to give
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
