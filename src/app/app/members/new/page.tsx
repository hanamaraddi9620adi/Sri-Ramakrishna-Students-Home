import { getSessionInfo } from "@/lib/auth";
import { Eyebrow } from "@/components/blocks";
import { MemberForm } from "@/components/member-form";

export const dynamic = "force-dynamic";

export default async function NewMemberPage() {
  const session = await getSessionInfo();

  if (!session?.isAdmin) {
    return (
      <section className="container-page py-16">
        <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
          Only the website admin can add members. If that should be you, ask
          for the admin post to be assigned to your profile.
        </p>
      </section>
    );
  }

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Members · new</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            Add a member.
          </h1>
          <p className="mt-4 max-w-prose2 leading-relaxed text-moon/85">
            Create the profile here first, then invite the same email from the
            Supabase dashboard (Authentication → Users → Invite). The login
            links to the profile automatically.
          </p>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <MemberForm adminProfileId={session.profile?.id ?? null} />
        </div>
      </section>
    </>
  );
}
