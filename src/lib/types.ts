/**
 * Shared row types for the members' area (Phase 3 tables).
 * Kept by hand — boring and readable beats generated cleverness.
 * If you change supabase/phase3.sql, update these to match.
 */

/** The seven posts of the Home, plus website admin and committee. */
export const POSTS = [
  "steward",
  "tlp",
  "veg_minister",
  "stock_minister",
  "store_keeper",
  "scholarship_manager",
  "collector",
  "admin",
  "committee",
] as const;

export type Post = (typeof POSTS)[number];

/** Human-readable names for each post, for the interface. */
export const POST_LABELS: Record<Post, string> = {
  steward: "Steward",
  tlp: "Turn List Putter (TLP)",
  veg_minister: "Veg Minister",
  stock_minister: "Stock Minister",
  store_keeper: "Store Keeper",
  scholarship_manager: "Scholarship Section Manager",
  collector: "Collector",
  admin: "Website admin",
  committee: "Committee member",
};

export type Profile = {
  id: string;
  auth_user_id: string | null;
  email: string;
  full_name: string;
  photo_url: string | null;
  course_type: string | null;
  course_name: string | null;
  year_of_study: string | null;
  joined_year: number | null;
  room: string | null;
  phone: string | null;
  guardian_contact: string | null;
  status: "resident" | "alumnus" | "committee";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type PostAssignment = {
  id: string;
  profile_id: string;
  post: Post;
  academic_year: string; // "2026-27"
  active: boolean;
  created_at: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  audience: "public" | "internal";
  author_id: string | null;
  published_at: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type TurnType = {
  id: string;
  name: string;
  description: string | null;
  people_needed: number;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type TurnAssignment = {
  id: string;
  turn_date: string; // "2026-07-27"
  turn_type_id: string;
  profile_id: string;
  status: "pending" | "done";
  assigned_by: string | null;
  created_at: string;
  updated_at: string;
};

export type RegisterSlug = "donated" | "store" | "veg" | "office";

export type Register = {
  id: string;
  slug: RegisterSlug;
  name: string;
  managed_by_post: Post;
};

export type RegisterItem = {
  id: string;
  register_id: string;
  item_name: string;
  unit: string;
  current_qty: number;
  low_stock_at: number | null;
  created_at: string;
  updated_at: string;
};

export type RegisterEntry = {
  id: string;
  item_id: string;
  type: "in" | "out";
  qty: number;
  donor_name: string | null;
  notes: string | null;
  entered_by: string | null;
  entry_date: string;
  created_at: string;
};

/** Is an item at or below its low-stock threshold? */
export function isLowStock(item: Pick<RegisterItem, "current_qty" | "low_stock_at">): boolean {
  return item.low_stock_at !== null && Number(item.current_qty) <= Number(item.low_stock_at);
}

/** Today's date as the DB stores turn dates: "YYYY-MM-DD" in IST. */
export function turnDate(date: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD; the Home lives in IST.
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/**
 * The academic year a date falls in, as "2026-27".
 * The Home's year turns over with admissions in June.
 */
export function academicYear(date: Date = new Date()): string {
  const startYear = date.getMonth() >= 5 ? date.getFullYear() : date.getFullYear() - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, "0");
  return `${startYear}-${endShort}`;
}
