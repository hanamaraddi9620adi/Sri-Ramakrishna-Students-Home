"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for client components (login form, admin forms).
 * Uses the public anon key; every read and write is still gated by
 * Row Level Security in the database.
 */
export function getBrowserSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createBrowserClient(url, anonKey);
}
