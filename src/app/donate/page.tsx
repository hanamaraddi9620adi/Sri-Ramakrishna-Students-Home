import type { Metadata } from "next";
import { donate, site } from "@/content/site";
import { Reveal } from "@/components/motion";
import { Eyebrow, HeroBackdrop, PhotoSlot } from "@/components/blocks";

export const metadata: Metadata = {
  title: "Donate",
  description: `Support ${site.name}, ${site.city} — a non-profit that has given students free boarding and lodging since ${site.founded}.`,
};

export default function DonatePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home19.jpg" position="center" />
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>For well-wishers</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            One century of givers. Room for one more.
          </h1>
          <p className="mt-6 max-w-prose2 text-lg font-light leading-relaxed text-moon/85">
            {donate.intro}
          </p>
        </div>
      </section>

      <section className="container-page grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.1fr,0.9fr] lg:gap-16">
        {/* Bank details */}
        <Reveal>
          <div className="h-full rounded-lg border border-line bg-paper-panel p-7 sm:p-9">
            <Eyebrow>Give by bank transfer or UPI</Eyebrow>
            {donate.detailsReady ? (
              <dl className="mt-6 space-y-4">
                {[
                  ["Account name", donate.bank.accountName],
                  ["Bank & branch", donate.bank.bankName],
                  ["Account number", donate.bank.accountNumber],
                  ["IFSC", donate.bank.ifsc],
                  ["UPI ID", donate.bank.upiId],
                ].map(([label, value]) => (
                  <div key={label} className="grid gap-1 border-b border-line pb-4 last:border-0 last:pb-0 sm:grid-cols-[10rem,1fr]">
                    <dt className="label text-ink-soft">{label}</dt>
                    <dd className="font-ui text-sm font-medium text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="mt-6 rounded-md border border-dashed border-ochre/50 bg-ochre-faint/60 p-6">
                <p className="leading-relaxed text-ink-soft">
                  The Home&rsquo;s official bank details and UPI ID will appear here
                  shortly, once confirmed by the management. Until then, please reach
                  the office and we will gladly guide your contribution:
                </p>
                <p className="label mt-4 text-ink">
                  {site.contact.phone} · {site.contact.email}
                </p>
              </div>
            )}
            <p className="mt-6 font-ui text-xs leading-relaxed text-ink-soft">
              {donate.receiptsNote.startsWith("[EDIT]")
                ? "Please contact the office regarding donation receipts."
                : donate.receiptsNote}
            </p>
          </div>
        </Reveal>

        {/* UPI QR slot */}
        <Reveal delay={120}>
          <div className="h-full rounded-lg border border-line bg-paper-panel p-7 sm:p-9">
            <Eyebrow>Scan to give</Eyebrow>
            <div className="mt-6">
              <PhotoSlot caption="The Home's official UPI QR code goes here — add the image from the management to /public and swap this slot." />
            </div>
          </div>
        </Reveal>
      </section>

      {/* In kind */}
      <section className="border-t border-line bg-paper-shade/60">
        <div className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-[0.9fr,1.1fr] lg:gap-20">
          <Reveal>
            <Eyebrow>Give in kind</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance sm:text-4xl">
              Not every gift is money.
            </h2>
            <p className="mt-4 max-w-prose2 leading-relaxed text-ink-soft">
              Many well-wishers have always supported the Home with provisions and
              things rather than funds. Every donated item is entered in the
              Home&rsquo;s register by its Stock Minister — a student — and accounted
              for.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <ul className="space-y-4">
              {donate.inKind.map((item) => (
                <li key={item} className="flex gap-3.5 leading-relaxed text-ink-soft">
                  <span aria-hidden="true" className="mt-2.5 h-[7px] w-[7px] shrink-0 rounded-full bg-ochre" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
