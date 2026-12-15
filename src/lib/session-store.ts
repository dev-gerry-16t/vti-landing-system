"use client";

import { useSyncExternalStore } from "react";

import { firstName } from "@/lib/account";
import { createClient } from "@/lib/supabase/client";

/** Sesión del cliente para el encabezado. Lee la sesión local del navegador; no llama al servidor. */
export type SessionSummary = { signedIn: boolean; name: string | null };

const SIGNED_OUT: SessionSummary = { signedIn: false, name: null };
let current: SessionSummary = SIGNED_OUT;
let started = false;
const listeners = new Set<() => void>();

function set(next: SessionSummary) {
  if (next.signedIn === current.signedIn && next.name === current.name) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function start() {
  if (started) return;
  started = true;
  const supabase = createClient();
  if (!supabase) return;
  supabase.auth.getSession().then(({ data }) => {
    const user = data.session?.user ?? null;
    set(user ? { signedIn: true, name: firstName(user) } : SIGNED_OUT);
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null;
    set(user ? { signedIn: true, name: firstName(user) } : SIGNED_OUT);
  });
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
