"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { BellGlyph } from "@/components/blocks";

const nav = [
  { href: "/about", label: "About" },
  { href: "/life", label: "Life at the Home" },
  { href: "/admissions", label: "Admissions" },
  { href: "/gallery", label: "Gallery" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
  { href: "/login", label: "Members" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the route changes
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-night-line bg-night/95 backdrop-blur print:hidden">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-ochre/50 bg-night-soft text-ochre">
            <BellGlyph className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-[0.95rem] leading-tight text-moon">
              {site.name}
            </span>
            <span className="label block text-[0.6rem] text-ochre">
              {site.city} · est. {site.founded}
            </span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`label rounded-md px-3 py-2 transition-colors ${
                  active
                    ? "text-ochre"
                    : "text-moon/75 hover:bg-night-soft hover:text-moon"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/donate"
            className="label ml-3 rounded-md bg-ochre px-4 py-2.5 text-night transition-colors hover:bg-[#e9a640]"
          >
            Donate
          </Link>
        </nav>

        <button
          type="button"
          className="rounded-md border border-night-line p-2 text-moon lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main mobile"
          className="border-t border-night-line bg-night lg:hidden"
        >
          <ul className="container-page flex flex-col py-2">
            {[{ href: "/", label: "Home" }, ...nav, { href: "/donate", label: "Donate" }].map(
              (item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`label block rounded-md px-3 py-3 ${
                      pathname === item.href ? "text-ochre" : "text-moon/80"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
