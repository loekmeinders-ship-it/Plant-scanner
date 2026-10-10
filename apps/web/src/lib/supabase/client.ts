"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getSupabaseAnonKey, getSupabaseUrl } from "./env";

/**
 * Supabase client for use in Client Components. Uses the public anon key,
 * safe to expose in the browser (RLS enforces access control).
 */
export function createClient(): SupabaseClient<Database> {
  return createBrowserClient<Database>(getSupabaseUrl(), getSupabaseAnonKey());
}
