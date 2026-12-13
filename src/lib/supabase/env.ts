/** Accepts the project URL even if it was pasted with a path such as `/rest/v1/`. */
function normalizeUrl(raw: string | undefined) {
  try {
    return new URL((raw ?? "").trim()).origin;
  } catch {
    return "";
  }
}

/** Public Supabase credentials. Both are safe to expose to the browser (access is enforced by RLS). */
export const SUPABASE_URL = normalizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
export const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

export const isSupabaseConfigured = SUPABASE_URL !== "" && SUPABASE_ANON_KEY !== "";

export const YACHT_BUCKET = "yacht-images";
