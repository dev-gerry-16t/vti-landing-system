import { getCatalogProducts } from "@/lib/catalog-data";
import { getProducts, searchSchema } from "@/lib/catalog";

import { WholesaleCarousel } from "./WholesaleCarousel";

const MAX_SKUS = 20;

/** SKU de mayoreo para la sección «Mayoreo» de la portada (spec 010). Sin catálogo no muestra nada. */
export async function WholesaleSkus() {
  const catalog = await getCatalogProducts();
  if (catalog.status !== "ok") return null;
  const search = searchSchema.parse({ sale: "wholesale" });
  const products = getProducts(catalog.products, search).slice(0, MAX_SKUS);
  if (!products.length) return null;
  return <WholesaleCarousel products={products} />;
}
