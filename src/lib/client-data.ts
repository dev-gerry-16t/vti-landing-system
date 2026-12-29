import "server-only";

import { cache } from "react";

import { parseCustomer, parseQuotes, type ClientCustomer, type ClientQuote } from "@/lib/client-panel";
import { parseOrderDetail, parseOrders, type ClientOrder, type ClientOrderDetail } from "@/lib/client-orders";
import { createClient } from "@/lib/supabase/server";

export type ClientAccount = {
  email: string;
  /** Nombre completo para mostrar: el del cliente en la base, si no el de la cuenta, si no el correo. */
  displayName: string;
  customer: ClientCustomer;
};

/**
 * Cuenta y datos del cliente con la sesión de las cookies (spec 004). La base solo devuelve lo de esa
 * cuenta (`my_customer`). `cache` evita repetir la consulta entre el layout y la página del mismo render.
 */
export const loadAccount = cache(async (): Promise<ClientAccount | null> => {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user?.email) return null;

  // Spec 037: liga las cotizaciones y la persona que el chat o un vendedor guardaron con este correo.
  // Es idempotente; si falla, el panel sigue con lo que ya está ligado.
  await supabase.rpc("claim_my_customer");
  const { data: row } = await supabase.rpc("my_customer");
  const customer = parseCustomer(row, user.email);
  const meta = user.user_metadata ?? {};
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  // Lo guardado en la cuenta (al cotizar o en Mi cuenta) completa lo que falte en la base.
  const filled: ClientCustomer = {
    name: customer.name || text(meta.full_name) || text(meta.name),
    phone: customer.phone || text(meta.whatsapp),
    email: customer.email,
    company: customer.company || text(meta.company),
    city: customer.city || text(meta.city),
  };
  return { email: user.email, displayName: filled.name || user.email, customer: filled };
});

/** Cotizaciones de la cuenta, de la más reciente a la más vieja (`my_quotes`). Null si la base falló. */
export const loadQuotes = cache(async (): Promise<ClientQuote[] | null> => {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("my_quotes");
  if (error) return null;
  return parseQuotes(data);
});

/** Pedidos de la cuenta, del más reciente al más viejo (`my_orders`, spec 020). Null si la base falló. */
export const loadOrders = cache(async (): Promise<ClientOrder[] | null> => {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("my_orders");
  if (error) return null;
  return parseOrders(data);
});

/**
 * Un pedido de la cuenta por su folio (`my_order`). `undefined` si la base falló; null si no es de la
 * cuenta o no existe.
 */
export const loadOrder = cache(async (folio: string): Promise<ClientOrderDetail | null | undefined> => {
  const supabase = await createClient();
  if (!supabase) return undefined;
  const { data, error } = await supabase.rpc("my_order", { p_folio: folio });
  if (error) return undefined;
  return parseOrderDetail(data);
});
