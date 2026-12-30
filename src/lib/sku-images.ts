import "server-only";

import { getCatalogProducts } from "@/lib/catalog-data";

/**
 * Foto de cada SKU según el catálogo publicado (caché del catálogo). La de la presentación si tiene;
 * si no, la del producto. Lo que ya no se publica queda sin foto.
 */
export async function skuImages(skus: string[]): Promise<Record<string, string>> {
  const wanted = new Set(skus.filter(Boolean));
  if (wanted.size === 0) return {};
  const load = await getCatalogProducts();
  if (load.status !== "ok") return {};
  const images: Record<string, string> = {};
  for (const product of load.products) {
    for (const variant of product.variantes) {
      const image = variant.imagen || product.imagen;
      if (wanted.has(variant.sku) && image) images[variant.sku] = image;
    }
  }
  return images;
}
