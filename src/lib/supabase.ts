import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Returns a Supabase client for server-side use (API routes), or null if
 * the environment variables are not configured yet. Forms detect null and
 * tell the visitor to contact the office instead of failing silently.
 *
 * Configure in .env.local (and in Vercel → Settings → Environment Variables):
 *   NEXT_PUBLIC_SUPABASE_URL=...
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
 */
export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false },
  });
}
