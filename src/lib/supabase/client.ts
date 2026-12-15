import { createBrowserClient } from "@supabase/ssr";

import { publicSupabaseEnv } from "@/lib/supabase/env";

/** Cliente del navegador con la sesión del cliente en cookies. Null si falta la configuración. */
export function createClient() {
  const env = publicSupabaseEnv();
  if (!env) return null;
  return createBrowserClient(env.url, env.key);
}
