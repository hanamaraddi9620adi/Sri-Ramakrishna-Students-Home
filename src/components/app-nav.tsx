"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { href: string; label: string };

const FULL: NavItem[] = [
  { href: "/app", label: "Dashboard" },
  { href: "/app/turns", label: "Turns" },
  { href: "/app/registers", label: "Registers" },
  { href: "/app/scholarships", label: "Scholarships" },
  { href: "/app/members", label: "Members" },
  { href: "/app/announcements", label: "Announcements" },
  { href: "/app/gallery", label: "Gallery" },
];

/** A committee member's whole world: admissions, and nothing else. */
const COMMITTEE_ONLY: NavItem[] = [{ href: "/app/admissions", label: "Admissions" }];

/**
 * Sub-navigation of the members' area.
 *
 * The menu only hides what a person cannot use — Row Level Security in
 * the database is what actually stops them. A committee member typing
 * /app/members by hand still sees nothing.
 */
export function AppNav({
  canReviewAdmissions,
  isCommitteeOnly,
}: {
  canReviewAdmissions: boolean;
  isCommitteeOnly: boolean;
}) {
  const pathname = usePathname();

  const items = isCommitteeOnly
    ? COMMITTEE_ONLY
    : canReviewAdmissions
      ? [...FULL, { href: "/app/admissions", label: "Admissions" }]
      : FULL;

  return (
    <nav
      aria-label="Members' area"
      className="border-b border-night-line bg-night-soft print:hidden"
    >
      <div className="container-page flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-0.5">
          {items.map((item) => {
            const active =
              item.href === "/app" ? pathname === "/app" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`label whitespace-nowrap rounded-md px-3 py-3 transition-colors ${
                  active ? "text-ochre" : "text-moon/75 hover:text-moon"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <form action="/api/auth/signout" method="post">
          <button
            type="submit"
            className="label whitespace-nowrap rounded-md px-3 py-2 text-moon/60 transition-colors hover:text-moon"
          >
            Sign out
          </button>
        </form>
      </div>
    </nav>
  );
}
