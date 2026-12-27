import { findPublishedSku, presentation, skuHref, type Product } from "@/lib/catalog";

/** Un renglón de la lista del hero (spec 016). Es ligero para viajar al navegador. */
export type HeroPick = {
  sku: string;
  nombre: string;
  categoria: string;
  presentacion: string;
  precio: number;
  imagen: string;
  href: string;
  mayoreo: boolean;
};

/** Arma los renglones en el orden de `skus`, saltando los que no están publicados. */
export function buildHeroPicks(products: Product[], skus: string[]): HeroPick[] {
  return skus.flatMap((sku) => {
    const product = findPublishedSku(products, sku);
    const variant = product?.variantes.find((v) => v.sku.toLowerCase() === sku.toLowerCase());
    if (!product || !variant) return [];
    return [
      {
        sku: variant.sku,
        nombre: product.nombre,
        categoria: product.categoria,
        presentacion: presentation(variant),
        precio: variant.precio,
        imagen: variant.imagen ?? product.imagen ?? "",
        href: skuHref(product, variant),
        mayoreo: variant.mayoreo,
      },
    ];
  });
}
