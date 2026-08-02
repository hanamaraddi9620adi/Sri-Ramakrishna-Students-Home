import Link from "next/link";
import { getSessionInfo } from "@/lib/auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { Eyebrow, HeroBackdrop } from "@/components/blocks";
import {
  ADMISSION_STATUSES,
  ADMISSION_STATUS_LABELS,
  type AdmissionApplication,
  type AdmissionStatus,
} from "@/lib/types";

export const dynamic = "force-dynamic";

/** The pipeline in the order an application travels, then the exits. */
const BOARD: AdmissionStatus[] = [
  "new",
  "shortlisted",
  "interview_scheduled",
  "selected",
  "joined",
];
const ASIDE: AdmissionStatus[] = ["waitlisted", "rejected"];

export default async function AdmissionsBoardPage() {
  const session = await getSessionInfo();
  const supabase = getServerSupabase();

  if (!session?.canReviewAdmissions || !supabase) {
    return (
      <section className="container-page py-16">
        <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
          The admissions pipeline is for the committee, the Steward and the
          admin. If you should be on it, ask the admin to assign you the
          committee post.
        </p>
      </section>
    );
  }

  const { data } = await supabase
    .from("admission_applications")
    .select("*")
    .order("created_at", { ascending: false });
  const applications = (data ?? []) as AdmissionApplication[];

  const byStatus = new Map<AdmissionStatus, AdmissionApplication[]>();
  for (const s of ADMISSION_STATUSES) byStatus.set(s, []);
  for (const a of applications) {
    byStatus.get(a.status)?.push(a);
  }

  return (
    <>
      <section className="relative isolate overflow-hidden bg-night text-moon">
        <HeroBackdrop src="/photos/home4.jpg" position="center" />
        <div className="container-page py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow dark>Admissions</Eyebrow>
              <h1 className="mt-4 font-display text-3xl leading-[1.15] sm:text-4xl">
                Who is asking for a place.
              </h1>
              <p className="mt-3 font-ui text-sm text-moon/70">
                {applications.length}{" "}
                {applications.length === 1 ? "application" : "applications"} in all
              </p>
            </div>
            <Link
              href="/app/admissions/print"
              className="label rounded-md border border-night-line px-4 py-2.5 text-moon/80 transition-colors hover:text-moon"
            >
              Printable list
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-12 sm:py-16">
        {applications.length === 0 ? (
          <p className="mx-auto max-w-prose2 leading-relaxed text-ink-soft">
            No applications yet. They arrive here the moment someone submits the
            form on the public Admissions page.
          </p>
        ) : (
          <>
            {/* The pipeline, as columns that scroll sideways on a phone */}
            <div className="-mx-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8">
              <div className="grid min-w-[56rem] grid-cols-5 gap-4">
                {BOARD.map((status) => {
                  const items = byStatus.get(status) ?? [];
                  return (
                    <div key={status} className="flex flex-col">
                      <div className="mb-3 flex items-baseline justify-between gap-2">
                        <p className="label text-ink-soft">
                          {ADMISSION_STATUS_LABELS[status]}
                        </p>
                        <span className="font-ui text-xs tabular-nums text-ink-soft">
                          {items.length}
                        </span>
                      </div>
                      <ul className="space-y-2">
                        {items.map((a) => (
                          <li key={a.id}>
                            <Link
                              href={`/app/admissions/${a.id}`}
                              className="block rounded-lg border border-line bg-paper-panel p-4 transition-colors hover:border-ochre/60"
                            >
                              <p className="font-display text-base leading-snug text-ink">
                                {a.full_name}
                              </p>
                              <p className="mt-1 font-ui text-xs text-ink-soft">
                                {a.course_type} · {a.college_name}
                              </p>
                              {a.interview_date && (
                                <p className="mt-1.5 font-ui text-xs font-semibold text-ochre-text">
                                  Interview{" "}
                                  {new Date(a.interview_date + "T00:00:00").toLocaleDateString(
                                    "en-IN",
                                    { day: "numeric", month: "short" }
                                  )}
                                </p>
                              )}
                            </Link>
                          </li>
                        ))}
                        {items.length === 0 && (
                          <li className="rounded-lg border border-dashed border-line px-4 py-6 text-center font-ui text-xs text-ink-soft">
                            —
                          </li>
                        )}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Waitlisted and not selected, kept out of the main flow */}
            {ASIDE.some((s) => (byStatus.get(s) ?? []).length > 0) && (
              <div className="mt-12 grid gap-6 sm:grid-cols-2">
                {ASIDE.map((status) => {
                  const items = byStatus.get(status) ?? [];
                  if (items.length === 0) return null;
                  return (
                    <div key={status}>
                      <Eyebrow>
                        {ADMISSION_STATUS_LABELS[status]} · {items.length}
                      </Eyebrow>
                      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line">
                        {items.map((a) => (
                          <li key={a.id}>
                            <Link
                              href={`/app/admissions/${a.id}`}
                              className="block bg-paper-panel px-5 py-3 transition-colors hover:bg-paper-shade/60"
                            >
                              <span className="font-ui text-sm text-ink">{a.full_name}</span>
                              <span className="ml-2 font-ui text-xs text-ink-soft">
                                {a.course_type}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
