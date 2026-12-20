import { getCatalogProducts } from "@/lib/catalog-data";
import type { CartCheck } from "@/lib/cart";
import { findPublishedSku, presentation, skuHref } from "@/lib/catalog";

/** Precio, nombre y foto vigentes de cada SKU del carrito. `null` si ya no se publica. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const skus =
    body && typeof body === "object" && Array.isArray((body as { skus?: unknown }).skus)
      ? ((body as { skus: unknown[] }).skus.filter((s) => typeof s === "string" && s.length <= 64) as string[])
      : null;
  if (!skus || skus.length > 100) {
    return Response.json({ error: "Lista de SKU inválida" }, { status: 400 });
  }

  const catalog = await getCatalogProducts({ fresh: true });
  if (catalog.status !== "ok") {
    return Response.json({ error: "Catálogo no disponible" }, { status: 503 });
  }

  const items: Record<string, CartCheck | null> = {};
  for (const sku of skus) {
    const product = findPublishedSku(catalog.products, sku);
    const variant = product?.variantes.find((v) => v.sku.toLowerCase() === sku.toLowerCase());
    items[sku] =
      product && variant
        ? {
            nombre: product.nombre,
            presentacion: presentation(variant),
            categoria: product.categoria,
            precio: variant.precio,
            imagen: variant.imagen ?? product.imagen ?? "",
            href: skuHref(product, variant),
          }
        : null;
  }
  return Response.json({ items }, { headers: { "Cache-Control": "no-store" } });
}
