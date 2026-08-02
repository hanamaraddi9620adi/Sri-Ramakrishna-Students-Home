"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/app", label: "Dashboard" },
  { href: "/app/turns", label: "Turns" },
  { href: "/app/registers", label: "Registers" },
  { href: "/app/members", label: "Members" },
  { href: "/app/announcements", label: "Announcements" },
  { href: "/app/gallery", label: "Gallery" },
];

/** Sub-navigation of the members' area, below the public header. */
export function AppNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Members' area" className="border-b border-night-line bg-night-soft">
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
