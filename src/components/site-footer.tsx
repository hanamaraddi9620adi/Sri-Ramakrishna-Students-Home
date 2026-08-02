import Link from "next/link";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-night-line bg-night text-moon print:hidden">
      <div className="container-page grid gap-10 py-14 md:grid-cols-3">
        <div className="max-w-xs">
          <p className="font-display text-lg">{site.name}</p>
          <p className="mt-3 text-sm leading-relaxed text-moon/70">
            {site.tagline} Run by its residents, sustained by its well-wishers.
          </p>
        </div>

        <div>
          <p className="label text-ochre">Visit us</p>
          <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-moon/80">
            {site.contact.addressLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p className="pt-2">
              <a
                href={`tel:${site.contact.phone.replace(/[^0-9+]/g, "")}`}
                className="transition-colors hover:text-ochre"
              >
                {site.contact.phone}
              </a>
            </p>
            <p>
              <a
                href={`mailto:${site.contact.email}`}
                className="transition-colors hover:text-ochre"
              >
                {site.contact.email}
              </a>
            </p>
          </address>
        </div>

        <div>
          <p className="label text-ochre">On this site</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-moon/80">
            {[
              ["/about", "About & History"],
              ["/life", "Life at the Home"],
              ["/admissions", "Admissions"],
              ["/donate", "Donate"],
              ["/gallery", "Gallery"],
              ["/news", "News"],
              ["/contact", "Contact"],
              ["/login", "Members' login"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link className="hover:text-moon" href={href}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-night-line">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-moon/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}, {site.city}. Serving students since{" "}
            {site.founded}.
          </p>
          <p>A non-profit institution. Free for every resident.</p>
        </div>
      </div>
    </footer>
  );
}
