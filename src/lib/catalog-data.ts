import "server-only";

import { createClient } from "@supabase/supabase-js";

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

export async function getCatalogProducts(): Promise<CatalogLoad> {
  const env = catalogEnv();
  if (!env) return { status: "missing" };

  const supabase = createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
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
    if (error) return { status: "error" };
    const page = (data ?? []) as KnowledgeRow[];
    rows.push(...page);
    if (page.length < pageSize) break;
  }

  return { status: "ok", products: mapKnowledgeRows(rows, env.url) };
}
