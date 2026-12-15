import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { publicSupabaseEnv } from "@/lib/supabase/env";

/** Cliente del servidor con la sesión del cliente. Null si falta la configuración. */
export async function createClient() {
  const env = publicSupabaseEnv();
  if (!env) return null;

  const cookieStore = await cookies();
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Un Server Component no siempre puede escribir cookies. El proxy renueva la sesión.
        }
      },
    },
  });
}
