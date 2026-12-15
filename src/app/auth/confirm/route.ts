import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { safeNext } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

/** Enlace mágico del correo de acceso (spec 003): valida el token y abre la sesión. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const type = (params.get("type") ?? "email") as EmailOtpType;
  const next = safeNext(params.get("next"));

  if (tokenHash && (type === "email" || type === "magiclink")) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
      if (!error) return NextResponse.redirect(new URL(next, request.url));
    }
  }

  const fail = new URL("/cliente/entrar", request.url);
  fail.searchParams.set("aviso", "enlace");
  fail.searchParams.set("next", next);
  return NextResponse.redirect(fail);
}
