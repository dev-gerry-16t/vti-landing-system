"use client";

import { useEffect, useRef, type RefObject } from "react";

import { trackListView, type ProductList } from "@/lib/analytics";
import type { CartItem } from "@/lib/cart";

type ListItem = Pick<CartItem, "sku" | "nombre" | "categoria" | "presentacion" | "precio">;

/**
 * Manda `view_item_list` cuando la lista entra en pantalla (spec 017). Una vez por cada
 * combinación de SKU distinta: si cambian los productos (otra categoría o búsqueda), se vuelve a medir.
 */
export function useListView(ref: RefObject<Element | null>, list: ProductList, items: ListItem[]) {
  const key = items.map((item) => item.sku).join("|");
  const sent = useRef("");
  const latest = useRef(items);
  // Se actualiza antes que el efecto de abajo, que lee los productos al entrar en pantalla.
  useEffect(() => {
    latest.current = items;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || !key || sent.current === key) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || sent.current === key) return;
        sent.current = key;
        trackListView(list, latest.current);
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, list, key]);
}
