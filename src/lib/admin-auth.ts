import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "./supabase/env";
import { createClient } from "./supabase/server";

/** Resolves the signed-in user and whether they are on the admin allow-list (once per request). */
export const getAdminSession = cache(async () => {
  await connection();
  if (!isSupabaseConfigured) return { configured: false as const };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { configured: true as const, supabase, user: null, isAdmin: false };
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return { configured: true as const, supabase, user: data.user, isAdmin: isAdmin === true };
});

/** Use at the top of every admin Server Component / Server Action. */
export async function requireAdmin() {
  await connection();
  const session = await getAdminSession();
  if (!session.configured || !session.user) redirect("/admin/login");
  if (!session.isAdmin) throw new Error("Not authorised");
  return { supabase: session.supabase, user: session.user };
}
