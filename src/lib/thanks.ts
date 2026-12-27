import { findPublishedSku, type Product } from "@/lib/catalog";

/** Máximo de productos en el carrusel de «Gracias» (spec 018). */
export const THANKS_LIMIT = 12;

/**
 * Productos del carrusel de «Gracias»: los de las categorías del catálogo que eligió, en el orden del catálogo.
 * Sin categorías válidas (o sin productos en ellas), los productos de `heroPicks`, sin repetir.
 */
export function thanksProducts(products: Product[], catalogSlugs: string[], fallbackSkus: string[], limit = THANKS_LIMIT) {
  const wanted = new Set(catalogSlugs);
  const chosen = wanted.size ? products.filter((product) => wanted.has(product.categoria_slug)) : [];
  if (chosen.length) return { products: chosen.slice(0, limit), fromInterests: true };

  const seen = new Set<string>();
  const picks = fallbackSkus.flatMap((sku) => {
    const product = findPublishedSku(products, sku);
    if (!product || seen.has(product.id)) return [];
    seen.add(product.id);
    return [product];
  });
  return { products: picks.slice(0, limit), fromInterests: false };
}
