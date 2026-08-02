import Link from "next/link";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { AccessRequests, type AccessRequestRow } from "@/components/access-requests";
import {
  POST_LABELS,
  academicYear,
  type PostAssignment,
  type Profile,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="text-ink-soft">The members&rsquo; area is not connected yet.</p>
      </section>
    );
  }

  // RLS decides what this person may see: members get the directory,
  // committee members get nothing here.
  const { data: profilesData } = await supabase
    .from("profiles")
    .select("*")
    .is("deleted_at", null)
    .order("full_name");
  const profiles = (profilesData ?? []) as Profile[];

  const { data: assignmentsData } = await supabase
    .from("post_assignments")
    .select("*")
    .eq("active", true);
  const assignments = (assignmentsData ?? []) as PostAssignment[];

  // Pending access requests — visible to Steward, Collector and admin
  // (RLS returns nothing for anyone else).
  const canReview =
    session.isAdmin ||
    session.posts.includes("steward") ||
    session.posts.includes("collector");
  let pendingRequests: AccessRequestRow[] = [];
  if (canReview) {
    const { data } = await supabase
      .from("access_requests")
      .select("id, full_name, email, phone, relation, message, created_at")
      .eq("status", "pending")
      .order("created_at");
    pendingRequests = (data ?? []) as AccessRequestRow[];
  }

  const year = academicYear();
  const postsFor = (profileId: string) =>
    assignments
      .filter((a) => a.profile_id === profileId && a.academic_year === year)
      .map((a) => POST_LABELS[a.post]);

  const residents = profiles.filter((p) => p.status === "resident");
  const alumni = profiles.filter((p) => p.status === "alumnus");
  const committee = profiles.filter((p) => p.status === "committee");

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow dark>Members</Eyebrow>
              <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
                The people of the Home.
              </h1>
            </div>
            {session.isAdmin && (
              <Link
                href="/app/members/new"
                className="label rounded-md bg-ochre px-4 py-2.5 text-night transition-colors hover:bg-[#e9a640]"
              >
                Add member
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        {canReview && pendingRequests.length > 0 && (
          <div className="mb-12">
            <Eyebrow>Access requests · {pendingRequests.length} waiting</Eyebrow>
            <p className="field-hint mb-4 mt-2">
              People asking for a members&rsquo; login. Approving creates their
              profile; the admin then sends the email invitation from the
              Supabase dashboard.
            </p>
            <AccessRequests
              requests={pendingRequests}
              reviewerProfileId={session.profile?.id ?? null}
            />
          </div>
        )}
        {profiles.length === 0 ? (
          <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
            No members yet.
            {session.isAdmin
              ? " Add the first one — probably yourself."
              : " The admin will add members soon."}
          </p>
        ) : (
          <div className="space-y-12">
            <MemberGroup
              title={`Residents · ${residents.length}`}
              people={residents}
              postsFor={postsFor}
              isAdmin={session.isAdmin}
            />
            {alumni.length > 0 && (
              <MemberGroup
                title={`Alumni · ${alumni.length}`}
                people={alumni}
                postsFor={postsFor}
                isAdmin={session.isAdmin}
              />
            )}
            {committee.length > 0 && session.isAdmin && (
              <MemberGroup
                title={`Committee · ${committee.length}`}
                people={committee}
                postsFor={postsFor}
                isAdmin={session.isAdmin}
              />
            )}
          </div>
        )}
      </section>
    </>
  );
}

function MemberGroup({
  title,
  people,
  postsFor,
  isAdmin,
}: {
  title: string;
  people: Profile[];
  postsFor: (id: string) => string[];
  isAdmin: boolean;
}) {
  return (
    <div>
      <Eyebrow>{title}</Eyebrow>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((p) => {
          const posts = postsFor(p.id);
          const card = (
            <div className="h-full rounded-lg border border-line bg-paper-panel p-5 transition-colors hover:border-ochre/50">
              <p className="font-display text-lg text-ink">{p.full_name}</p>
              <p className="mt-1 font-ui text-sm text-ink-soft">
                {[p.course_name || p.course_type, p.year_of_study, p.room && `Room ${p.room}`]
                  .filter(Boolean)
                  .join(" · ") || "—"}
              </p>
              {posts.length > 0 && (
                <p className="mt-3 flex flex-wrap gap-1.5">
                  {posts.map((label) => (
                    <span
                      key={label}
                      className="rounded bg-ochre-faint px-2 py-0.5 font-ui text-xs font-semibold text-ochre-text"
                    >
                      {label}
                    </span>
                  ))}
                </p>
              )}
            </div>
          );
          return (
            <li key={p.id}>
              {isAdmin ? (
                <Link href={`/app/members/${p.id}`} className="block h-full">
                  {card}
                </Link>
              ) : (
                card
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
