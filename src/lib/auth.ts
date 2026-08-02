import { getServerSupabase } from "@/lib/supabase-server";
import type { Post, PostAssignment, Profile } from "@/lib/types";

export type SessionInfo = {
  /** The Supabase auth user id. */
  userId: string;
  /** The auth email (always present for our email logins). */
  email: string;
  /** The member profile linked to this login — null until the admin creates it. */
  profile: Profile | null;
  /** Active post assignments of this member (all years, active=true). */
  assignments: PostAssignment[];
  /** Convenience: the active posts as a simple list. */
  posts: Post[];
  isAdmin: boolean;
  canPostAnnouncements: boolean;
  /** Scholarship Section Manager (or admin). */
  canManageScholarships: boolean;
  /** Committee, Steward or admin — the admissions pipeline. */
  canReviewAdmissions: boolean;
  /**
   * True for a committee member who is not part of the Home itself.
   * They see the admissions module and nothing else — the database
   * enforces it, this flag only keeps the menus honest.
   */
  isCommitteeOnly: boolean;
};

/**
 * Reads the logged-in member's profile and active posts, for server
 * components under /app. Returns null when not logged in (the
 * middleware normally prevents that) or when Supabase is not
 * configured.
 */
export async function getSessionInfo(): Promise<SessionInfo | null> {
  const supabase = getServerSupabase();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("auth_user_id", user.id)
    .is("deleted_at", null)
    .maybeSingle<Profile>();

  let assignments: PostAssignment[] = [];
  if (profile) {
    const { data } = await supabase
      .from("post_assignments")
      .select("*")
      .eq("profile_id", profile.id)
      .eq("active", true)
      .order("academic_year", { ascending: false });
    assignments = (data ?? []) as PostAssignment[];
  }

  const posts = assignments.map((a) => a.post);
  const isAdmin = posts.includes("admin");
  return {
    userId: user.id,
    email: user.email ?? "",
    profile,
    assignments,
    posts,
    isAdmin,
    canPostAnnouncements: isAdmin || posts.includes("steward"),
    canManageScholarships: isAdmin || posts.includes("scholarship_manager"),
    canReviewAdmissions: isAdmin || posts.includes("committee") || posts.includes("steward"),
    isCommitteeOnly: !isAdmin && profile?.status === "committee",
  };
}
