"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CatalogPage } from "@/components/catalog/CatalogPage";
import { catalogHref, catalogQuery, validateCatalogSearch, type CatalogSearch, type Product } from "@/lib/catalog";

export function CatalogBrowser({
  products,
  category,
  openedSku = "",
}: {
  products: Product[];
  category: string;
  openedSku?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const search = validateCatalogSearch({
    q: params.get("q") ?? "",
    line: params.get("line") ?? "",
    sale: params.get("sale") ?? "",
    unit: params.get("unit") ?? "",
    min: params.get("min") ?? "",
    max: params.get("max") ?? "",
    sort: params.get("sort") ?? "featured",
    view: params.get("view") ?? "grid",
    limit: params.get("limit") ?? 24,
  });

  const onChange = (patch: Partial<CatalogSearch>, clearCategory = false) => {
    const next = { ...search, limit: 24, ...patch };
    if (openedSku && !clearCategory) {
      // La ficha sigue abierta: los filtros cambian la cuadrícula de abajo, no la dirección del SKU.
      const qs = catalogQuery(next);
      router.replace(qs ? `${window.location.pathname}?${qs}` : window.location.pathname, { scroll: false });
      return;
    }
    const href = catalogHref(clearCategory ? undefined : category || undefined, next);
    router.replace(href.startsWith("/catalogo") ? href : pathname, { scroll: false });
  };

  return (
    <CatalogPage
      products={products}
      search={search}
      category={category}
      onChange={onChange}
      openedSku={openedSku}
    />
  );
}
