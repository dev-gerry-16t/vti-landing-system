import "server-only";

import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";

import type { Product } from "@/lib/catalog";
import { mapKnowledgeRows, type KnowledgeRow } from "@/lib/catalog-map";

export type CatalogLoad =
  | { status: "ok"; products: Product[] }
  | { status: "missing" }
  | { status: "error" };

function catalogEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

/** Lee de Supabase todos los productos publicados. Lanza el error para que no se guarde en caché. */
async function fetchPublishedRows(url: string, key: string, noStore: boolean): Promise<KnowledgeRow[]> {
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(noStore ? { global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) } } : {}),
  });

  const rows: KnowledgeRow[] = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("product_knowledge")
      .select(
        "product_code, name, slug, line_name, category_name, category_slug, supplier_code, physical_form, image_url, what_it_is, uses, how_to_use, business_opportunity, presentations",
      )
      .neq("line_name", "Envases")
      .order("name")
      .range(from, from + pageSize - 1);
    if (error) throw new Error(`product_knowledge: ${error.message}`);
    const page = (data ?? []) as KnowledgeRow[];
    rows.push(...page);
    if (page.length < pageSize) break;
  }
  return rows;
}

/** Productos publicados guardados 1 hora (perfil `catalogo`); la base borra la caché al cambiar (spec 008). */
async function cachedPublishedRows(url: string, key: string): Promise<KnowledgeRow[]> {
  "use cache";
  cacheLife("catalogo");
  cacheTag("catalogo");
  return fetchPublishedRows(url, key, false);
}

/**
 * Catálogo publicado. Por defecto sale de la caché (1 hora, se borra al cambiar el catálogo).
 * `fresh: true` lee al momento: lo usa `/api/carrito` para mostrar el precio vigente antes de cotizar.
 */
export async function getCatalogProducts({ fresh = false }: { fresh?: boolean } = {}): Promise<CatalogLoad> {
  const env = catalogEnv();
  if (!env) return { status: "missing" };

  let rows: KnowledgeRow[];
  try {
    rows = fresh ? await fetchPublishedRows(env.url, env.key, true) : await cachedPublishedRows(env.url, env.key);
  } catch {
    // Si falla durante el build, esta parte se arma en la visita en vez de quedar fija con el error.
    await connection();
    return { status: "error" };
  }

  return { status: "ok", products: mapKnowledgeRows(rows, env.url) };
}
