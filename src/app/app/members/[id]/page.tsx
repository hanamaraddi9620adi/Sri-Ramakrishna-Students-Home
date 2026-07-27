import { notFound } from "next/navigation";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { MemberForm } from "@/components/member-form";
import { MemberSoftDelete } from "@/components/member-soft-delete";
import { PostAssignmentManager } from "@/components/post-assignment-manager";
import type { PostAssignment, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MemberEditPage({ params }: { params: { id: string } }) {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session?.isAdmin || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
          Only the website admin can edit members.
        </p>
      </section>
    );
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", params.id)
    .is("deleted_at", null)
    .maybeSingle<Profile>();
  if (!profileData) notFound();

  const { data: assignmentsData } = await supabase
    .from("post_assignments")
    .select("*")
    .eq("profile_id", profileData.id)
    .order("academic_year", { ascending: false });
  const assignments = (assignmentsData ?? []) as PostAssignment[];

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Members · edit</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            {profileData.full_name}
          </h1>
          <p className="mt-2 font-ui text-sm text-moon/70">
            {profileData.auth_user_id
              ? "Login connected."
              : "No login yet — invite this email from the Supabase dashboard (Authentication → Users → Invite user)."}
          </p>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-2xl space-y-12">
          <MemberForm profile={profileData} adminProfileId={session.profile?.id ?? null} />

          <div>
            <Eyebrow>Posts held</Eyebrow>
            <p className="field-hint mb-4 mt-2">
              Rights follow the post: the yearly handover is done here by
              deactivating last year&rsquo;s rows and assigning this
              year&rsquo;s.
            </p>
            <PostAssignmentManager
              profileId={profileData.id}
              assignments={assignments}
              adminProfileId={session.profile?.id ?? null}
            />
          </div>

          <div className="rounded-lg border border-line bg-paper-shade/60 p-5">
            <Eyebrow>Remove from the Home</Eyebrow>
            <p className="field-hint mb-4 mt-2">
              This hides the member everywhere but keeps the history (a soft
              delete). For someone who finished their course, prefer marking
              them an alumnus above.
            </p>
            <MemberSoftDelete
              profileId={profileData.id}
              name={profileData.full_name}
              adminProfileId={session.profile?.id ?? null}
            />
          </div>
        </div>
      </section>
    </>
  );
}
