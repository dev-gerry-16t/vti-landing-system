"use client";

import type { User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";

import { firstName } from "@/lib/account";
import { createClient } from "@/lib/supabase/client";

/** Sesión del cliente para el encabezado. Lee la sesión local del navegador. */
export type SessionSummary = { signedIn: boolean; name: string | null; email: string | null };

const SIGNED_OUT: SessionSummary = { signedIn: false, name: null, email: null };
let current: SessionSummary = SIGNED_OUT;
let started = false;
const listeners = new Set<() => void>();

function set(next: SessionSummary) {
  if (next.signedIn === current.signedIn && next.name === current.name && next.email === current.email) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function summary(user: User | null): SessionSummary {
  return user ? { signedIn: true, name: firstName(user), email: user.email ?? null } : SIGNED_OUT;
}

// Al entrar, una vez por cuenta, se liga lo que el chat o un vendedor guardaron con ese correo
// (spec 037). Quien entró por código no trae nombre en la cuenta: si ya está ligada a un cliente
// con nombre, se copia a la cuenta; updateUser avisa (USER_UPDATED) y el encabezado se actualiza.
const filled = new Set<string>();
function fillName(supabase: NonNullable<ReturnType<typeof createClient>>, user: User | null) {
  if (!user || filled.has(user.id)) return;
  filled.add(user.id);
  // Fuera del aviso de Auth: llamar a Supabase dentro de onAuthStateChange puede trabarse.
  window.setTimeout(async () => {
    await supabase.rpc("claim_my_customer");
    if (firstName(user)) return;
    const { data } = await supabase.rpc("my_customer");
    const name = (data as { name?: string | null } | null)?.name?.trim();
    if (name) await supabase.auth.updateUser({ data: { full_name: name } });
  }, 0);
}

function start() {
  if (started) return;
  started = true;
  const supabase = createClient();
  if (!supabase) return;
  const onUser = (user: User | null) => {
    set(summary(user));
    fillName(supabase, user);
  };
  supabase.auth.getSession().then(({ data }) => onUser(data.session?.user ?? null));
  supabase.auth.onAuthStateChange((_event, session) => onUser(session?.user ?? null));
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Null en el servidor y en el primer render: el encabezado muestra «Entrar» mientras tanto. */
export function useSession(): SessionSummary | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
