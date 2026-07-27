import { NextResponse } from "next/server";
import { getServerSupabase } from "@/lib/supabase-server";

/** Signs the member out and returns to the public homepage. */
export async function POST(request: Request) {
  const supabase = getServerSupabase();
  if (supabase) {
    await supabase.auth.signOut();
  }
  return NextResponse.redirect(new URL("/", request.url), { status: 302 });
}
