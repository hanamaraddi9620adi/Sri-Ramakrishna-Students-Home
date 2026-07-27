import type { Metadata } from "next";
/* eslint-disable @next/next/no-img-element */
import { galleryAlbums, site } from "@/content/site";
import { Reveal } from "@/components/motion";
import { Eyebrow, PhotoSlot } from "@/components/blocks";

export const metadata: Metadata = {
  title: "Gallery",
  description: `Photographs of ${site.name}, ${site.city} — the building, daily life, and events through the year.`,
};

export default function GalleryPage() {
  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>Gallery</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            The Home, in photographs.
          </h1>
          <p className="mt-6 max-w-prose2 text-lg font-light leading-relaxed text-moon/85">
            A place is more than its story. These albums show the building, the days
            and the occasions of the Home.
          </p>
        </div>
      </section>

      <section className="container-page space-y-16 py-16 sm:py-20">
        {galleryAlbums.map((album, i) => (
          <Reveal key={album.title} delay={i * 80}>
            <div>
              <Eyebrow>{album.title}</Eyebrow>
              <p className="mt-3 max-w-prose2 leading-relaxed text-ink-soft">{album.description}</p>
              <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {album.photos.length > 0 ? (
                  album.photos.map((photo) => (
                    <figure
                      key={photo.src}
                      className="overflow-hidden rounded-lg border border-line bg-paper-panel"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </figure>
                  ))
                ) : (
                  <PhotoSlot caption={`Photos of "${album.title}" go here — add images to /public/gallery and list them in src/content/site.ts.`} />
                )}
              </div>
            </div>
          </Reveal>
        ))}
      </section>
    </>
  );
}
