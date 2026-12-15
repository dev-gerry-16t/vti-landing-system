import { getCatalogProducts } from "@/lib/catalog-data";
import { buildSearchIndex } from "@/lib/search-index";

/** Índice ligero del catálogo publicado para el buscador del encabezado. */
export async function GET() {
  const catalog = await getCatalogProducts();
  if (catalog.status !== "ok") {
    return Response.json({ entries: [] }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json(
    { entries: buildSearchIndex(catalog.products) },
    { headers: { "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600" } },
  );
}
