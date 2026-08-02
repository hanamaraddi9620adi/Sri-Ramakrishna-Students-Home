import type { Metadata } from "next";
import { admissions, site } from "@/content/site";
import { Reveal } from "@/components/motion";
import { Eyebrow, HeroBackdrop } from "@/components/blocks";
import { ApplicationForm } from "@/components/application-form";

export const metadata: Metadata = {
  title: "Admissions",
  description: `How to seek admission to ${site.name}: eligibility, the committee's process, and the online application form. Boarding and lodging are completely free.`,
};

export default function AdmissionsPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home7.jpg" position="top" />
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>Admissions</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            If you have the merit, the Home has the room.
          </h1>
          <p className="mt-6 max-w-prose2 text-lg font-light leading-relaxed text-moon/85">
            Admission is decided by the Home&rsquo;s management committee, on two
            grounds only: how well you have studied, and how much your family needs
            the support. There are no fees at any stage &mdash; not to apply, not to
            stay.
          </p>
        </div>
      </section>

      {/* Eligibility */}
      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[0.9fr,1.1fr] lg:gap-20">
          <Reveal>
            <Eyebrow>Who may apply</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance sm:text-4xl">
              Merit first. Need always.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <ul className="space-y-4">
              {admissions.eligibility.map((item) => (
                <li key={item} className="flex gap-3.5 leading-relaxed text-ink-soft">
                  <span aria-hidden="true" className="mt-2.5 h-[7px] w-[7px] shrink-0 rounded-full bg-ochre" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Process — a true sequence, so ordered steps are earned here */}
      <section className="border-y border-line bg-paper-shade/60">
        <div className="container-page py-16 sm:py-20">
          <Reveal>
            <Eyebrow>The process</Eyebrow>
            <h2 className="mt-4 max-w-2xl font-display text-3xl leading-tight text-balance sm:text-4xl">
              Four steps, decided by the committee.
            </h2>
          </Reveal>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {admissions.process.map((p, i) => (
              <li key={p.step} className="bg-paper-panel p-6 sm:p-7">
                <Reveal delay={i * 90}>
                  <p className="font-ui text-sm font-semibold tabular-nums text-ochre-text">
                    Step {i + 1}
                  </p>
                  <h3 className="mt-2 font-display text-xl text-ink">{p.step}</h3>
                  <p className="mt-2.5 text-[0.95rem] leading-relaxed text-ink-soft">{p.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>

          <Reveal delay={150}>
            <div className="mt-8 grid gap-6 rounded-lg border border-line bg-paper-panel p-6 sm:p-8 lg:grid-cols-[auto,1fr] lg:gap-12">
              <p className="label text-ink-soft">Documents for the interview</p>
              <div>
                <ul className="grid gap-2.5 text-[0.95rem] leading-relaxed text-ink-soft sm:grid-cols-2">
                  {admissions.documents.map((d) => (
                    <li key={d} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-line" />
                      {d}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 font-ui text-xs leading-relaxed text-ink-soft">{admissions.note}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Application form */}
      <section id="apply" className="container-page py-16 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <Eyebrow>Apply online</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance sm:text-4xl">
              The application form
            </h2>
            <p className="mt-4 max-w-prose2 leading-relaxed text-ink-soft">
              Answer honestly and completely — this form is how the committee first
              meets you. Fields marked * are required.
            </p>
          </Reveal>
          <div className="mt-10">
            <ApplicationForm />
          </div>
        </div>
      </section>
    </>
  );
}
