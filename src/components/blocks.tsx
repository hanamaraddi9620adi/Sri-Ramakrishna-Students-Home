import Image from "next/image";
import { dayOrder } from "@/content/site";

/**
 * A photograph of the Home sitting quietly behind a night-blue page
 * hero. Purely decorative — the heading is the content, so the image
 * carries an empty alt and is hidden from screen readers.
 *
 * Drop it as the first child of a `relative isolate overflow-hidden`
 * night section.
 */
export function HeroBackdrop({
  src,
  position = "center",
}: {
  src: string;
  /** Which part of the photograph to keep when it is cropped. */
  position?: "top" | "center" | "bottom";
}) {
  const objectPosition =
    position === "top" ? "object-top" : position === "bottom" ? "object-bottom" : "object-center";
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <Image src={src} alt="" fill sizes="100vw" className={`object-cover ${objectPosition}`} />
      <div className="absolute inset-0 bg-night/85" />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-night/80" />
    </div>
  );
}

/** Section eyebrow: kumkum dot + small Plex label. */
export function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`label kumkum-dot ${dark ? "text-moon/80" : "text-ink-soft"}`}>{children}</p>
  );
}

/**
 * The Order of the Day — the Home's signature element.
 * A printed-card bell schedule: first bell 5:55, prayer 6:00 …
 */
export function DayOrder({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="overflow-hidden rounded-lg border border-night-line bg-night-soft/60"
      role="group"
      aria-label="Order of the day at the Home"
    >
      <div className="flex items-center justify-between gap-4 border-b border-night-line px-4 py-2.5 sm:px-5">
        <span className="label text-ochre">Order of the day</span>
        <BellGlyph className="h-4 w-4 text-ochre/80" />
      </div>
      <ul
        className={`grid grid-cols-2 gap-px bg-night-line sm:grid-cols-3 ${
          compact ? "lg:grid-cols-6" : ""
        }`}
      >
        {dayOrder.map((item) => (
          <li key={item.time + item.label} className="bg-night px-4 py-3.5 sm:px-5">
            <span className="font-ui text-sm font-semibold tabular-nums text-ochre">
              {item.time}
            </span>
            <span className="mt-1 block text-[0.86rem] leading-snug text-moon/85">
              {item.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A framed placeholder where a real photograph of the Home will go.
 * Replace by dropping an image into /public and using <Image>.
 */
export function PhotoSlot({
  caption,
  className = "",
}: {
  caption: string;
  className?: string;
}) {
  return (
    <figure className={`overflow-hidden rounded-lg border border-line bg-paper-panel ${className}`}>
      <div
        aria-hidden="true"
        className="flex aspect-[4/3] items-center justify-center bg-[radial-gradient(ellipse_at_top,#F6E7CC_0%,#EFEBDE_55%,#E7E1cf_100%)]"
      >
        <BellGlyph className="h-10 w-10 text-ochre-deep/40" />
      </div>
      <figcaption className="border-t border-line px-4 py-2.5 font-ui text-xs text-ink-soft">
        {caption}
      </figcaption>
    </figure>
  );
}

/** A small brass bell, drawn inline — no icon library needed for one glyph. */
export function BellGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3c-3.6 0-6 2.6-6 6.4V14l-1.6 2.4c-.3.5 0 1.1.6 1.1h14c.6 0 .9-.6.6-1.1L18 14V9.4C18 5.6 15.6 3 12 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M10 20.2a2.2 2.2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
