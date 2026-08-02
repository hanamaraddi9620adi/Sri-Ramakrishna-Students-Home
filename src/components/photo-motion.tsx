"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** Shared with the other motion components: honour the OS setting. */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/**
 * The hero photograph behind the front page: it drifts very slowly
 * upward as the visitor scrolls, so the night-blue text panel feels
 * like it is settling onto the building. Still and sharp for anyone
 * who asked their system for less motion.
 */
export function ParallaxPhoto({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        // Only while the photograph is anywhere near the viewport.
        if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
        setOffset(Math.round(rect.top * -0.12));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes="100vw"
        className="object-cover"
        style={
          reduced
            ? undefined
            : { transform: `translate3d(0, ${offset}px, 0) scale(1.12)` }
        }
      />
    </div>
  );
}

export type LightboxPhoto = { src: string; alt: string };

/**
 * A gallery grid whose photographs open full-screen when clicked.
 * Keyboard: Escape closes, ← and → move between photographs — the
 * same keys people expect from any photo viewer.
 */
export function PhotoGrid({ photos }: { photos: LightboxPhoto[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (openIndex === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight") setOpenIndex((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft")
        setOpenIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener("keydown", onKey);
    // Stop the page behind from scrolling while the viewer is open.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [openIndex, photos.length]);

  const open = openIndex !== null ? photos[openIndex] : null;

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.src}>
            <button
              type="button"
              onClick={() => setOpenIndex(i)}
              className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg border border-line bg-paper-shade"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 30vw, 45vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />
              <span className="absolute inset-0 bg-night/0 transition-colors duration-300 group-hover:bg-night/20" />
              <span className="sr-only">View larger</span>
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photograph"
          className="fixed inset-0 z-[100] flex flex-col bg-night/95 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setOpenIndex(null)}
        >
          <div className="flex justify-end">
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpenIndex(null)}
              className="label rounded-md border border-night-line px-4 py-2 text-moon/80 hover:text-moon"
            >
              Close ✕
            </button>
          </div>
          <div
            className="relative mx-auto my-4 w-full max-w-5xl flex-1"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={open.src}
              alt={open.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          <div
            className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setOpenIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length))
              }
              className="label rounded-md border border-night-line px-4 py-2 text-moon/80 hover:text-moon"
            >
              ← Previous
            </button>
            <p className="hidden max-w-xl text-center font-ui text-sm text-moon/70 sm:block">
              {open.alt}
            </p>
            <button
              type="button"
              onClick={() => setOpenIndex((i) => (i === null ? i : (i + 1) % photos.length))}
              className="label rounded-md border border-night-line px-4 py-2 text-moon/80 hover:text-moon"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </>
  );
}
