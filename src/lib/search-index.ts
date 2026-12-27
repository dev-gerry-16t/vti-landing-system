import { normalizeText, presentation, skuHref, type Product } from "@/lib/catalog";

/** Una entrada del índice que usa el buscador del encabezado. Es ligera para viajar al navegador. */
export type SearchEntry = {
  sku: string;
  nombre: string;
  categoria: string;
  clave: string;
  presentacion: string;
  precio: number;
  imagen: string;
  href: string;
};

export function buildSearchIndex(products: Product[]): SearchEntry[] {
  return products.flatMap((product) => {
    const variant = product.variantes.reduce<Product["variantes"][number] | undefined>(
      (best, v) => (!best || v.precio < best.precio ? v : best),
      undefined,
    );
    if (!variant) return [];
    return [
      {
        sku: variant.sku,
        nombre: product.nombre,
        categoria: product.categoria,
        clave: product.clave,
        presentacion: presentation(variant),
        precio: variant.precio,
        imagen: variant.imagen ?? product.imagen ?? "",
        href: skuHref(product, variant),
      },
    ];
  });
}

/**
 * Busca en el índice sin importar acentos ni mayúsculas. Primero los nombres que empiezan con el
 * texto, luego los que tienen una palabra que empieza con él, y al final cualquier coincidencia
 * en el nombre, la clave o la categoría.
 */
export function searchEntries(entries: SearchEntry[], query: string, limit = 6): SearchEntry[] {
  const q = normalizeText(query);
  if (!q) return [];
  const ranked: { entry: SearchEntry; rank: number }[] = [];
  for (const entry of entries) {
    const name = normalizeText(entry.nombre);
    let rank: number;
    if (name.startsWith(q)) rank = 0;
    else if (name.split(/[\s\-/(]+/).some((word) => word.startsWith(q))) rank = 1;
    else if (name.includes(q)) rank = 2;
    else if (normalizeText(entry.clave) === q) rank = 2;
    else if (normalizeText(`${entry.clave} ${entry.categoria}`).includes(q)) rank = 3;
    else continue;
    ranked.push({ entry, rank });
  }
  ranked.sort(
    (a, b) =>
      a.rank - b.rank ||
      a.entry.nombre.localeCompare(b.entry.nombre, "es", { numeric: true, sensitivity: "base" }) ||
      a.entry.precio - b.entry.precio,
  );
  return ranked.slice(0, limit).map((item) => item.entry);
}
