import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { PrintButton } from "@/components/print-button";
import { site } from "@/content/site";
import {
  ADMISSION_STATUS_LABELS,
  type AdmissionApplication,
  type AdmissionStatus,
} from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * A clean sheet for the committee to carry into the room. No PDF
 * library — the browser's own "Print → Save as PDF" does the job,
 * and the print stylesheet below strips away everything that is not
 * the applications themselves.
 */
export default async function AdmissionsPrintPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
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

  // Default to the list the committee actually carries: the selected.
  const status = (searchParams.status ?? "selected") as AdmissionStatus | "all";

  let query = supabase.from("admission_applications").select("*").order("full_name");
  if (status !== "all") query = query.eq("status", status);
  const { data } = await query;
  const applications = (data ?? []) as AdmissionApplication[];

  const heading =
    status === "all" ? "All applications" : ADMISSION_STATUS_LABELS[status as AdmissionStatus];

  return (
    <div className="bg-paper print:bg-white">
      {/* Controls — hidden on paper */}
      <div className="border-b border-line bg-night text-moon print:hidden">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-6">
          <div>
            <p className="label text-ochre">Printable list</p>
            <p className="mt-1 font-ui text-sm text-moon/75">
              {applications.length}{" "}
              {applications.length === 1 ? "application" : "applications"} · {heading}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["selected", "shortlisted", "interview_scheduled", "new", "all"] as const).map(
              (s) => (
                <a
                  key={s}
                  href={`/app/admissions/print?status=${s}`}
                  className={`label rounded-md border px-3 py-2 transition-colors ${
                    status === s
                      ? "border-ochre bg-ochre text-night"
                      : "border-night-line text-moon/75 hover:text-moon"
                  }`}
                >
                  {s === "all" ? "All" : ADMISSION_STATUS_LABELS[s]}
                </a>
              )
            )}
            <PrintButton />
          </div>
        </div>
      </div>

      <div className="container-page max-w-4xl py-10 print:max-w-none print:py-0">
        {/* Letterhead — appears on the printed page */}
        <header className="mb-8 border-b border-line pb-5">
          <h1 className="font-display text-2xl text-ink">{site.name}</h1>
          <p className="mt-1 font-ui text-sm text-ink-soft">
            {site.city} · Established {site.founded}
          </p>
          <p className="mt-3 font-ui text-sm font-semibold text-ink">
            Admission applications — {heading}
          </p>
          <p className="font-ui text-xs text-ink-soft">
            Printed {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}{" "}
            · confidential, for committee use
          </p>
        </header>

        {applications.length === 0 ? (
          <p className="leading-relaxed text-ink-soft print:hidden">
            No applications with this status yet.
          </p>
        ) : (
          <ol className="space-y-6">
            {applications.map((a, i) => (
              <li
                key={a.id}
                className="break-inside-avoid rounded-lg border border-line bg-paper-panel p-5 print:rounded-none print:border-ink/20 print:bg-white"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
                  <h2 className="font-display text-lg text-ink">
                    {i + 1}. {a.full_name}
                  </h2>
                  <p className="font-ui text-xs text-ink-soft">
                    {ADMISSION_STATUS_LABELS[a.status]}
                    {a.interview_date &&
                      ` · interview ${new Date(a.interview_date + "T00:00:00").toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short", year: "numeric" }
                      )}`}
                  </p>
                </div>

                <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-[0.85rem] sm:grid-cols-2">
                  <Row label="Phone" value={a.phone} />
                  <Row label="Email" value={a.email} />
                  <Row label="Course" value={`${a.course_type} — ${a.course_name}`} />
                  <Row label="College" value={a.college_name} />
                  <Row label="Year" value={a.year_of_study} />
                  <Row label="Previous marks" value={a.previous_marks} />
                  <Row label="Family income" value={a.family_income} />
                  <Row label="Guardian" value={a.guardian_name} />
                  <Row label="Address" value={a.address} full />
                </dl>

                <div className="mt-3 border-t border-line pt-2">
                  <p className="label text-ink-soft">Why they are asking</p>
                  <p className="mt-1 text-[0.85rem] leading-relaxed text-ink-soft">{a.reason}</p>
                </div>

                {a.committee_remarks && (
                  <div className="mt-3 border-t border-line pt-2">
                    <p className="label text-ink-soft">Committee remarks</p>
                    <p className="mt-1 text-[0.85rem] leading-relaxed text-ink-soft">
                      {a.committee_remarks}
                    </p>
                  </div>
                )}

                {/* Room for the committee's pen */}
                <div className="mt-4 hidden border-t border-dashed border-ink/30 pt-6 print:block">
                  <p className="font-ui text-[0.7rem] uppercase tracking-widest text-ink-soft">
                    Notes / decision
                  </p>
                  <div className="mt-6 border-b border-dotted border-ink/30" />
                  <div className="mt-5 border-b border-dotted border-ink/30" />
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  full = false,
}: {
  label: string;
  value: string | null;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : undefined}>
      <dt className="inline font-ui text-xs font-semibold text-ink-soft">{label}: </dt>
      <dd className="inline font-ui text-ink">{value || "—"}</dd>
    </div>
  );
}
