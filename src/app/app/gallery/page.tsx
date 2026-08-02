import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { GalleryReview } from "@/components/gallery-review";
import type { GallerySubmission } from "@/lib/gallery";

export const dynamic = "force-dynamic";

export default async function GalleryReviewPage() {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session?.canPostAnnouncements || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
          Only the admin or the Steward reviews photographs sent to the gallery.
        </p>
      </section>
    );
  }

  const { data } = await supabase
    .from("gallery_submissions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  const submissions = (data ?? []) as GallerySubmission[];

  const pending = submissions.filter((s) => s.status === "pending");
  const decided = submissions.filter((s) => s.status !== "pending");

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Gallery · review</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            Photographs waiting at the door.
          </h1>
          <p className="mt-4 max-w-prose2 leading-relaxed text-moon/85">
            Sent in by old boarders and well-wishers. Nothing reaches the public
            gallery until you accept it &mdash; and rejecting one deletes the
            file for good.
          </p>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-14">
          <div>
            <Eyebrow>
              Waiting {pending.length > 0 ? `· ${pending.length}` : ""}
            </Eyebrow>
            <div className="mt-5">
              {pending.length === 0 ? (
                <p className="leading-relaxed text-ink-soft">
                  Nothing waiting. The album is up to date.
                </p>
              ) : (
                <GalleryReview
                  submissions={pending}
                  reviewerProfileId={session.profile?.id ?? null}
                />
              )}
            </div>
          </div>

          {decided.length > 0 && (
            <div>
              <Eyebrow>Already decided</Eyebrow>
              <ul className="mt-5 divide-y divide-line overflow-hidden rounded-lg border border-line">
                {decided.slice(0, 40).map((s) => (
                  <li
                    key={s.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 bg-paper-panel px-5 py-3"
                  >
                    <span className="font-ui text-sm text-ink">
                      <span
                        className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${
                          s.status === "approved"
                            ? "bg-ochre-faint text-ochre-text"
                            : "bg-paper-shade text-ink-soft"
                        }`}
                      >
                        {s.status}
                      </span>
                      {s.caption}
                    </span>
                    <span className="font-ui text-xs text-ink-soft">
                      {s.uploader_name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
