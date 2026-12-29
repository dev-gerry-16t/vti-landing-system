import "server-only";

import { createClient } from "@supabase/supabase-js";

import { parseCheckout, type CheckoutView } from "@/lib/checkout";
import { isQuoteCode } from "@/lib/public-quote";
import { publicSupabaseEnv } from "@/lib/supabase/env";

/**
 * Checkout por el código público de la cotización (spec 019). Sin sesión y sin caché: el estado cambia
 * cuando el personal revisa el comprobante. Lanza si la base no responde.
 */
export async function loadCheckout(code: string): Promise<CheckoutView> {
  if (!isQuoteCode(code)) return { state: "NOT_FOUND" };
  const env = publicSupabaseEnv();
  if (!env) throw new Error("Falta la configuración pública de Supabase.");

  const supabase = createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  const { data, error } = await supabase.rpc("checkout_view", { p_code: code });
  if (error) throw new Error(error.message);
  return parseCheckout(data);
}
