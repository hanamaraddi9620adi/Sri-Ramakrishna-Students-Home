import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow } from "@/components/blocks";
import { AdmissionDecision } from "@/components/admission-decision";
import { ConvertToMember } from "@/components/convert-to-member";
import { ADMISSION_STATUS_LABELS, type AdmissionApplication } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ApplicationPage({ params }: { params: { id: string } }) {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session?.canReviewAdmissions || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
          The admissions pipeline is for the committee, the Steward and the admin.
        </p>
      </section>
    );
  }

  const { data } = await supabase
    .from("admission_applications")
    .select("*")
    .eq("id", params.id)
    .maybeSingle<AdmissionApplication>();
  if (!data) notFound();

  const fields: [string, string | null][] = [
    ["Phone", data.phone],
    ["Email", data.email],
    ["Date of birth", data.date_of_birth],
    ["Address", data.address],
    ["Course", `${data.course_type} — ${data.course_name}`],
    ["College", data.college_name],
    ["Year of study", data.year_of_study],
    ["Previous marks", data.previous_marks],
    ["Family income", data.family_income],
    ["Guardian", data.guardian_name],
    ["Guardian's occupation", data.guardian_occupation],
  ];

  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page py-12 sm:py-14">
          <Eyebrow dark>Admissions · application</Eyebrow>
          <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
            {data.full_name}
          </h1>
          <p className="mt-3 font-ui text-sm text-moon/70">
            {ADMISSION_STATUS_LABELS[data.status]} · applied{" "}
            {new Date(data.created_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <Link
            href="/app/admissions"
            className="label mt-5 inline-block rounded-md border border-night-line px-4 py-2.5 text-moon/80 transition-colors hover:text-moon"
          >
            ← Back to the pipeline
          </Link>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-12">
          {/* ── The applicant's own words ── */}
          <div>
            <Eyebrow>Why they are asking</Eyebrow>
            <blockquote className="mt-4 rounded-lg border border-line bg-paper-panel p-6 leading-relaxed text-ink-soft">
              {data.reason}
            </blockquote>
          </div>

          {/* ── The particulars ── */}
          <div>
            <Eyebrow>Particulars</Eyebrow>
            <dl className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line">
              {fields.map(([label, value]) => (
                <div key={label} className="grid gap-1 bg-paper-panel px-5 py-3 sm:grid-cols-[12rem,1fr]">
                  <dt className="label text-ink-soft">{label}</dt>
                  <dd className="font-ui text-sm text-ink">{value || "—"}</dd>
                </div>
              ))}
            </dl>
            <p className="field-hint mt-3">
              These details are private to the committee. They are never readable
              from the public website.
            </p>
          </div>

          {/* ── The committee's decision ── */}
          <div>
            <Eyebrow>The committee&rsquo;s decision</Eyebrow>
            <div className="mt-4">
              <AdmissionDecision application={data} />
            </div>
          </div>

          {/* ── Bring a selected applicant into the Home ── */}
          {session.isAdmin && (data.status === "selected" || data.status === "joined") && (
            <div className="rounded-lg border border-line bg-paper-shade/60 p-6">
              <Eyebrow>Into the Home</Eyebrow>
              <p className="field-hint mb-4 mt-2">
                Creates a member profile from this application and marks it
                joined. Afterwards, invite the same email from the Supabase
                dashboard so they can log in.
              </p>
              <ConvertToMember
                application={data}
                adminProfileId={session.profile?.id ?? null}
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
