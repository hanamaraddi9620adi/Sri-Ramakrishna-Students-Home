import type { Metadata } from "next";
import { site } from "@/content/site";
import { Reveal } from "@/components/motion";
import { Eyebrow } from "@/components/blocks";
import { EnquiryForm } from "@/components/enquiry-form";

export const metadata: Metadata = {
  title: "Contact",
  description: `Reach ${site.name}, ${site.city} — address, phone, email and enquiry form.`,
};

export default function ContactPage() {
  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>Contact</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            Write to the Home.
          </h1>
          <p className="mt-6 max-w-prose2 text-lg font-light leading-relaxed text-moon/85">
            For admissions, donations, or anything else — the office will reply.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-[0.85fr,1.15fr] lg:gap-16">
        <Reveal>
          <div className="h-full rounded-lg border border-line bg-paper-panel p-7 sm:p-9">
            <Eyebrow>The office</Eyebrow>
            <address className="mt-6 space-y-1.5 not-italic leading-relaxed text-ink-soft">
              <p className="font-display text-lg text-ink">{site.name}</p>
              {site.contact.addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </address>
            <dl className="mt-6 space-y-3 border-t border-line pt-6">
              <div className="grid grid-cols-[5rem,1fr] gap-2">
                <dt className="label text-ink-soft">Phone</dt>
                <dd className="font-ui text-sm text-ink">{site.contact.phone}</dd>
              </div>
              <div className="grid grid-cols-[5rem,1fr] gap-2">
                <dt className="label text-ink-soft">Email</dt>
                <dd className="font-ui text-sm text-ink">{site.contact.email}</dd>
              </div>
            </dl>
            <p className="mt-6 font-ui text-xs leading-relaxed text-ink-soft">
              Visiting? Mornings after 8:00 and evenings after 7:45 find the residents
              free — the hours between belong to prayer, college and the day&rsquo;s
              turns.
            </p>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="rounded-lg border border-line bg-paper-panel p-7 sm:p-9">
            <Eyebrow>Send an enquiry</Eyebrow>
            <div className="mt-6">
              <EnquiryForm />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
