import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { AnnouncementComposer, AnnouncementItem } from "@/components/announcements";
import type { Announcement } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="text-ink-soft">The members&rsquo; area is not connected yet.</p>
      </section>
    );
  }

  const { data } = await supabase
    .from("announcements")
    .select("*")
    .is("deleted_at", null)
    .order("published_at", { ascending: false });
  const announcements = (data ?? []) as Announcement[];

  const canPost = session.canPostAnnouncements;

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Announcements</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            The notice board.
          </h1>
          <p className="mt-4 max-w-prose2 leading-relaxed text-moon/85">
            Internal notices stay inside the Home.
            {canPost && " Public ones also appear on the website's News page."}
          </p>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-10">
          {canPost && (
            <div className="rounded-lg border border-line bg-paper-panel p-6">
              <Eyebrow>Post an announcement</Eyebrow>
              <div className="mt-4">
                <AnnouncementComposer authorProfileId={session.profile?.id ?? null} />
              </div>
            </div>
          )}

          {announcements.length > 0 ? (
            <ul className="space-y-4">
              {announcements.map((a) => (
                <AnnouncementItem
                  key={a.id}
                  announcement={a}
                  canManage={canPost}
                  editorProfileId={session.profile?.id ?? null}
                />
              ))}
            </ul>
          ) : (
            <p className="leading-relaxed text-ink-soft">
              Nothing on the notice board yet.
              {canPost ? " Post the first announcement above." : ""}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
