/**
 * CareerTwin AI — Supabase Client Stub / Config Interface
 *
 * Provides a structured boundary for future Supabase initialization
 * (Authentication, PostgreSQL Database, pgvector embeddings, and Storage).
 */

export interface SupabaseConfig {
  url: string | undefined;
  anonKey: string | undefined;
  isConfigured: boolean;
}

export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey && !url.includes('your-project')),
  };
}

/**
 * Validates that Supabase credentials have been configured before executing data operations.
 */
export function ensureSupabaseConfigured(): void {
  const config = getSupabaseConfig();
  if (!config.isConfigured) {
    throw new Error(
      'Supabase is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.'
    );
  }
}
