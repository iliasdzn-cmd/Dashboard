import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { mockSupabase } from "./demo/mockClient";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// When no Supabase credentials are present the app runs in DEMO mode: a fully
// clickable build backed by in-memory seed data, no backend required.
export const isSupabaseConfigured = Boolean(url && anonKey);
export const isDemo = !isSupabaseConfigured;

const realClient: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Consumers import `supabase` and stay unaware of which backend is active.
export const supabase: SupabaseClient =
  realClient ?? (mockSupabase as unknown as SupabaseClient);
