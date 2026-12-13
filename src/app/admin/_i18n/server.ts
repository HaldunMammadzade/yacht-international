import "server-only";
import { cookies } from "next/headers";
import { ADMIN_LANG_COOKIE, DEFAULT_ADMIN_LANG, DICTS, isAdminLang, type AdminLang } from "./dict";

/** Admin language from the cookie (German by default). Reading cookies makes the caller dynamic – use inside <Suspense>. */
export async function getAdminLang(): Promise<AdminLang> {
  const value = (await cookies()).get(ADMIN_LANG_COOKIE)?.value;
  return isAdminLang(value) ? value : DEFAULT_ADMIN_LANG;
}

export async function getT() {
  const lang = await getAdminLang();
  return { lang, t: DICTS[lang] };
}
