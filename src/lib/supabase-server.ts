import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Supabase client for Server Components and Route Handlers, carrying
 * the logged-in member's session from cookies. Row Level Security in
 * the database decides what this person may actually see or change —
 * the anon key alone grants nothing.
 *
 * Returns null when the env vars are missing (e.g. a fresh checkout),
 * so pages can show a polite message instead of crashing.
 */
export function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  const cookieStore = cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component, where Next.js forbids
          // writing cookies. Safe to ignore: the middleware refreshes
          // sessions on every request.
        }
      },
    },
  });
}
