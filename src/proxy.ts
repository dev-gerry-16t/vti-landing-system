import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { safeNext } from "@/lib/account";
import { publicSupabaseEnv } from "@/lib/supabase/env";

/**
 * Sesión del cliente (spec 003). Solo cubre /cliente: renueva la sesión y manda a
 * /cliente/entrar a quien no la tiene. El resto de la página no pasa por aquí.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isSignIn = pathname.startsWith("/cliente/entrar");
  const env = publicSupabaseEnv();
  if (!env) return isSignIn ? NextResponse.next() : NextResponse.redirect(new URL("/cliente/entrar", request.url));

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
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

  if (isSignIn && signedIn) {
    const url = new URL(safeNext(request.nextUrl.searchParams.get("next")), request.url);
    return NextResponse.redirect(url);
  }
  if (!isSignIn && !signedIn) {
    const url = request.nextUrl.clone();
    url.pathname = "/cliente/entrar";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/cliente", "/cliente/:path*"],
};
