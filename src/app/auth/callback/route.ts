import { NextResponse, type NextRequest } from "next/server";

import { safeNext } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

/** Regreso de Google (spec 003): cambia el código por la sesión. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const next = safeNext(params.get("next"));

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(next, request.url));
    }
  }

  const fail = new URL("/cliente/entrar", request.url);
  fail.searchParams.set("aviso", "google");
  fail.searchParams.set("next", next);
  return NextResponse.redirect(fail);
}
