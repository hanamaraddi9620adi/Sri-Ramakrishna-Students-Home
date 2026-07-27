import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Shared queries and shapes for the Turn List pages.
 * Assignments are fetched with the person's name and the turn's
 * name joined in, because every view needs both.
 */

export type AssignmentRow = {
  id: string;
  turn_date: string;
  status: "pending" | "done";
  profile_id: string;
  turn_type_id: string;
  profile: { id: string; full_name: string } | null;
  turn_type: { id: string; name: string } | null;
};

const ASSIGNMENT_SELECT =
  "id, turn_date, status, profile_id, turn_type_id, profile:profiles(id, full_name), turn_type:turn_types(id, name)";

/** Assignments between two dates (inclusive), oldest date first. */
export async function fetchAssignments(
  supabase: SupabaseClient,
  from: string,
  to: string
): Promise<AssignmentRow[]> {
  const { data } = await supabase
    .from("turn_assignments")
    .select(ASSIGNMENT_SELECT)
    .gte("turn_date", from)
    .lte("turn_date", to)
    .order("turn_date");
  return (data ?? []) as unknown as AssignmentRow[];
}

/** Shift a "YYYY-MM-DD" date by whole days. */
export function shiftDate(date: string, days: number): string {
  const d = new Date(date + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
}

/** "Sunday 27 July" for a "YYYY-MM-DD" date. */
export function prettyDate(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
