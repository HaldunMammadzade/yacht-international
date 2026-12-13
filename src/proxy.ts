import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";

const LOGIN = "/admin/login";

/**
 * Guards every /admin/* route: visitors without a valid Supabase session are sent to /admin/login,
 * and the session cookie is refreshed on the way through. (Admin-only authorization is enforced again
 * in the admin layout and in every Server Action, and by Row Level Security in the database.)
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === LOGIN;
  const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (!isSupabaseConfigured) return isLogin ? NextResponse.next() : redirectTo(LOGIN);

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  let signedIn = false;
  try {
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  } catch {
    signedIn = false;
  }

  if (!signedIn && !isLogin) return redirectTo(LOGIN);
  if (signedIn && isLogin) return redirectTo("/admin");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
