"use client";

import { useSyncExternalStore } from "react";

import { addItem, parseCart, removeItem, setQuantity, type CartItem } from "@/lib/cart";

/** Carrito en `localStorage`. Varias pestañas ven el mismo carrito con el evento `storage`. */
const KEY = "valmarti.carrito.v1";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let memory: CartItem[] | null = null;
let cachedRaw: string | null | undefined;
let cachedItems: CartItem[] = EMPTY;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function snapshot(): CartItem[] {
  if (memory) return memory;
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = parseCart(raw);
  }
  return cachedItems;
}

function write(items: CartItem[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
    memory = null;
  } catch {
    // Sin almacenamiento disponible (modo privado estricto): el carrito vive mientras dure la página.
    memory = items;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const cart = {
  add: (item: CartItem) => write(addItem(snapshot(), item)),
  setQuantity: (sku: string, quantity: number) => write(setQuantity(snapshot(), sku, quantity)),
  remove: (sku: string) => write(removeItem(snapshot(), sku)),
  replace: (items: CartItem[]) => write(items),
  clear: () => write([]),
};

/** Renglones del carrito. En el servidor y antes de hidratar es `null`, para no mostrar un carrito vacío falso. */
export function useCart(): CartItem[] | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
