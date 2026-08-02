import type { Metadata } from "next";
import { galleryAlbums, site } from "@/content/site";
import { getSupabase } from "@/lib/supabase";
import { galleryPhotoUrl, type GallerySubmission } from "@/lib/gallery";
import { Reveal } from "@/components/motion";
import { Eyebrow, HeroBackdrop } from "@/components/blocks";
import { GalleryUpload } from "@/components/gallery-upload";
import { PhotoGrid, type LightboxPhoto } from "@/components/photo-motion";

export const metadata: Metadata = {
  title: "Gallery",
  description: `Photographs of ${site.name}, ${site.city} — the building, daily life, and events through the year.`,
};

/** Look for newly approved photographs every 5 minutes. */
export const revalidate = 300;

/**
 * Photographs sent in by old boarders and well-wishers, once the
 * Steward has accepted them. If the database is unreachable the page
 * simply shows the Home's own albums.
 */
async function getContributed(): Promise<
  (LightboxPhoto & { by: string; note: string | null })[]
> {
  const supabase = getSupabase();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("gallery_submissions")
      .select("storage_path, caption, taken_note, uploader_name")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(60);
    if (error || !data) return [];
    return (data as Pick<
      GallerySubmission,
      "storage_path" | "caption" | "taken_note" | "uploader_name"
    >[]).map((row) => ({
      src: galleryPhotoUrl(row.storage_path),
      alt: row.caption,
      by: row.uploader_name,
      note: row.taken_note,
    }));
  } catch {
    return [];
  }
}

export default async function GalleryPage() {
  const contributed = await getContributed();

  return (
    <>
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home1.jpg" position="center" />
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>Gallery</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            The Home, in photographs.
          </h1>
          <p className="mt-6 max-w-prose2 text-lg font-light leading-relaxed text-moon/85">
            A place is more than its story. These albums show the building, the
            days and the occasions of the Home &mdash; and old boarders are
            welcome to add their own.
          </p>
          <a
            href="#contribute"
            className="label mt-8 inline-block rounded-md bg-ochre px-5 py-3 text-night transition-colors hover:bg-[#e9a640]"
          >
            Send a photograph
          </a>
        </div>
      </section>

      <section className="container-page space-y-20 py-16 sm:py-20">
        {galleryAlbums.map((album, i) => (
          <Reveal key={album.title} delay={i * 60}>
            <div>
              <Eyebrow>{album.title}</Eyebrow>
              <p className="mt-3 max-w-prose2 leading-relaxed text-ink-soft">
                {album.description}
              </p>
              <div className="mt-7">
                <PhotoGrid photos={album.photos} />
              </div>
            </div>
          </Reveal>
        ))}

        {contributed.length > 0 && (
          <Reveal>
            <div>
              <Eyebrow>Sent by old boarders &amp; well-wishers</Eyebrow>
              <p className="mt-3 max-w-prose2 leading-relaxed text-ink-soft">
                Photographs contributed by those who have lived here or stood by
                the Home, and accepted by the Steward.
              </p>
              <div className="mt-7">
                <PhotoGrid photos={contributed} />
              </div>
              <ul className="mt-5 grid gap-1 font-ui text-xs text-ink-soft sm:grid-cols-2 lg:grid-cols-3">
                {contributed.map((p) => (
                  <li key={p.src} className="truncate">
                    {p.alt} &mdash; {p.by}
                    {p.note ? ` · ${p.note}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </section>

      {/* ── Contribute ──────────────────────────────────────────── */}
      <section id="contribute" className="border-t border-line bg-paper-shade/50 scroll-mt-20">
        <div className="container-page py-16 sm:py-20">
          <div className="mx-auto max-w-2xl">
            <Eyebrow>Add to the album</Eyebrow>
            <h2 className="mt-4 font-display text-3xl leading-tight text-balance">
              Have a photograph of the Home?
            </h2>
            <p className="mt-4 leading-relaxed text-ink-soft">
              Old boarders carry years the Home has no picture of. If you have a
              photograph &mdash; a batch, a festival, a prayer hall long
              repainted &mdash; send it here. The Steward reviews every
              submission before it joins the album, so the Home&rsquo;s gallery
              stays its own.
            </p>
            <div className="mt-8">
              <GalleryUpload />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
