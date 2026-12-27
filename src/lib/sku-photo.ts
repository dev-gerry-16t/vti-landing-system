/**
 * Versiones de la foto del SKU (spec 014). Junto a `<SKU>.jpg` el bucket guarda `<SKU>.webp`
 * (1200 px) y `<SKU>_200.webp` (200 px). La URL que viaja por el sitio sigue siendo la del JPEG;
 * cada lugar pide aquí la versión de su tamaño y cae al JPEG si esa versión no existe.
 */
export type PhotoSize = "grande" | "chica";

const SKU_JPG = /(\/storage\/v1\/object\/public\/sku-images\/[^/?#]+)\.jpg(?=[?#]|$)/;

/** Lista de URLs para probar en orden: primero la versión del tamaño pedido, luego el JPEG. */
export function skuPhotoSources(url: string, size: PhotoSize): string[] {
  const src = url.trim();
  if (!src) return [];
  if (!SKU_JPG.test(src)) return [src];
  return [src.replace(SKU_JPG, size === "chica" ? "$1_200.webp" : "$1.webp"), src];
}
