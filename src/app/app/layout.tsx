import type { Metadata } from "next";
import { getSessionInfo } from "@/lib/auth";
import { AppNav } from "@/components/app-nav";

export const metadata: Metadata = {
  title: "Members' area",
  robots: { index: false, follow: false },
};

/**
 * Shell of the protected members' area. The middleware has already
 * made sure only logged-in people reach anything under /app; each
 * page then checks its own permissions, and Row Level Security in
 * the database is the final word.
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionInfo();
  return (
    <>
      <AppNav
        canReviewAdmissions={session?.canReviewAdmissions ?? false}
        isCommitteeOnly={session?.isCommitteeOnly ?? false}
      />
      {children}
    </>
  );
}
