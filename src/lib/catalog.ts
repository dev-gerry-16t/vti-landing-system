import { z } from "zod";
import { catalogCategories, featuredIds } from "@/data/catalog";

export const variantSchema = z.object({
  sku: z.string(),
  presentacion: z.string(),
  contenido: z.number(),
  unidad: z.string(),
  precio: z.number(),
  precio_por_unidad: z.number().nullable(),
  mayoreo: z.boolean(),
  envase_a_cambio: z.boolean(),
  precio_antes_de_iva: z.boolean(),
  slug: z.string().optional(),
  imagen: z.string().optional(),
});
export const productSchema = z.object({
  id: z.string(),
  slug: z.string(),
  nombre: z.string(),
  linea: z.string(),
  categoria: z.string(),
  categoria_slug: z.string(),
  clave: z.string(),
  tipo: z.string(),
  precio_desde: z.number(),
  variantes: z.array(variantSchema),
  imagen: z.string().optional(),
  product_code: z.string().optional(),
  orden: z.number().optional(),
  que_es: z.string().optional(),
  para_que_sirve: z.string().optional(),
  como_se_usa: z.string().optional(),
  como_se_vende: z.string().optional(),
});
export const catalogSchema = z.object({
  moneda: z.string(),
  actualizacion: z.string(),
  productos: z.array(productSchema),
});
export type Product = z.infer<typeof productSchema>;
export type Variant = z.infer<typeof variantSchema>;
export const searchSchema = z.object({
  q: z.string().default(""),
  line: z.string().default(""),
  sale: z.string().default(""),
  unit: z.string().default(""),
  min: z.string().default(""),
  max: z.string().default(""),
  sort: z.string().default("featured"),
  view: z.string().default("grid"),
  limit: z.number().default(24),
});

export function validateCatalogSearch(raw: Record<string, unknown>) {
  const text = (key: string, fallback = "") => {
    const value = raw[key];
    return typeof value === "string" ? value : typeof value === "number" ? String(value) : fallback;
  };
  const limitRaw = raw["limit"];
  const limitNumber =
    typeof limitRaw === "number"
      ? limitRaw
      : typeof limitRaw === "string" && limitRaw.trim()
        ? Number(limitRaw)
        : 24;
  return {
    q: text("q"),
    line: text("line"),
    sale: text("sale"),
    unit: text("unit"),
    min: text("min"),
    max: text("max"),
    sort: text("sort", "featured"),
    view: text("view", "grid"),
    limit: Number.isFinite(limitNumber) ? limitNumber : 24,
  };
}

export type CatalogSearch = z.infer<typeof searchSchema>;
export const defaultCatalogSearch: CatalogSearch = searchSchema.parse({});

export const normalizeText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-MX")
    .trim();

export const money = (price: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(price);

export const presentation = (variant: Variant) =>
  variant.presentacion === "Pieza"
    ? `Pieza · capacidad ${variant.contenido} ${variant.unidad}`
    : `${variant.presentacion} · ${variant.contenido} ${variant.unidad}`;

export function eligibleVariants(product: Product, filters: CatalogSearch) {
  const min = priceBound(filters.min),
    max = priceBound(filters.max);
  return product.variantes.filter(
    (v) =>
      (!["retail", "wholesale"].includes(filters.sale) ||
        v.mayoreo === (filters.sale === "wholesale")) &&
      (!["Lt", "Kg"].includes(filters.unit) || v.unidad === filters.unit) &&
      (min === null || v.precio >= min) &&
      (max === null || v.precio <= max),
  );
}

function priceBound(value: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, n) : null;
}

export function getProducts(products: Product[], filters: CatalogSearch, category = "") {
  const query = normalizeText(filters.q);
  const min = priceBound(filters.min),
    max = priceBound(filters.max);
  const results = products.filter((p) => {
    if (category && p.categoria_slug !== category) return false;
    if (filters.line && p.linea !== filters.line) return false;
    if (query && !normalizeText(`${p.nombre} ${p.clave}`).includes(query)) return false;
    const variants = eligibleVariants(p, filters);
    return variants.some(
      (v) => (min === null || v.precio >= min) && (max === null || v.precio <= max),
    );
  });
  const price = (p: Product) => Math.min(...eligibleVariants(p, filters).map((v) => v.precio));
  results.sort((a, b) => {
    if (filters.sort === "price-asc") return price(a) - price(b);
    if (filters.sort === "price-desc") return price(b) - price(a);
    if (filters.sort !== "name") {
      const aIndex = featuredIds.indexOf(a.id),
        bIndex = featuredIds.indexOf(b.id);
      const featured = (aIndex < 0 ? 999 : aIndex) - (bIndex < 0 ? 999 : bIndex);
      if (featured) return featured;
    }
    const byName = a.nombre.localeCompare(b.nombre, "es", { numeric: true, sensitivity: "base" });
    if (byName) return byName;
    return (a.variantes[0]?.precio ?? 0) - (b.variantes[0]?.precio ?? 0);
  });
  return results;
}

/**
 * Spec 011: la misma búsqueda en todo el catálogo, sin categoría ni filtros,
 * agrupada por categoría. Sirve para avisar cuando un filtro esconde lo que se busca.
 */
export function searchElsewhere(products: Product[], q: string) {
  if (!normalizeText(q)) return { total: 0, categories: [] };
  const found = getProducts(products, { ...defaultCatalogSearch, q });
  const groups = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of found) {
    const group = groups.get(p.categoria_slug) ?? { slug: p.categoria_slug, name: p.categoria, count: 0 };
    group.count += 1;
    groups.set(p.categoria_slug, group);
  }
  const categories = [...groups.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"),
  );
  return { total: found.length, categories };
}

export const getProductBySlug = (products: Product[], slug: string) =>
  products.find((p) => p.slug === slug);
export const getCategories = () => catalogCategories;
export const safeLimit = (value: number, total: number) =>
  Math.min(total, Math.max(24, Math.floor(Number.isFinite(value) ? value : 24)));
export const quantityValue = (value: number) =>
  Math.max(1, Math.floor(Number.isFinite(value) ? value : 1));

export function skuHref(
  product: Product,
  variant: Variant = product.variantes[0]!,
  search: Partial<CatalogSearch> = {},
) {
  const slug = variant.slug?.trim() || product.slug;
  const qs = catalogQuery(search);
  const path = `/catalogo/${encodeURIComponent(product.categoria_slug)}/${encodeURIComponent(variant.sku)}/${encodeURIComponent(slug)}`;
  return qs ? `${path}?${qs}` : path;
}

export function skuDocumentTitle(product: Product, variant: Variant) {
  return `${product.nombre} · ${presentation(variant)} | VALMARTI · Soluciones Químicas`;
}

export function siblingVariants(products: Product[], product: Product): Variant[] {
  const code = product.product_code?.trim();
  const group = code
    ? products.filter(
        (item) => item.product_code === code && item.categoria_slug === product.categoria_slug,
      )
    : [product];
  return [...group]
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || a.id.localeCompare(b.id))
    .flatMap((item) => item.variantes);
}

export function findPublishedSku(products: Product[], sku: string) {
  const wanted = sku.trim().toLowerCase();
  return products.find((item) => item.variantes.some((variant) => variant.sku.toLowerCase() === wanted));
}

export function catalogQuery(search: Partial<CatalogSearch> = {}) {
  const merged = { ...defaultCatalogSearch, ...search };
  const params = new URLSearchParams();
  if (merged.q) params.set("q", merged.q);
  if (merged.line) params.set("line", merged.line);
  if (merged.sale) params.set("sale", merged.sale);
  if (merged.unit) params.set("unit", merged.unit);
  if (merged.min) params.set("min", merged.min);
  if (merged.max) params.set("max", merged.max);
  if (merged.sort && merged.sort !== "featured") params.set("sort", merged.sort);
  if (merged.view && merged.view !== "grid") params.set("view", merged.view);
  if (merged.limit && merged.limit !== 24) params.set("limit", String(merged.limit));
  return params.toString();
}

export function catalogHref(categoria?: string, search: Partial<CatalogSearch> = {}) {
  const path = categoria ? `/catalogo/${categoria}` : "/catalogo";
  const qs = catalogQuery(search);
  return qs ? `${path}?${qs}` : path;
}

export function pigmentKey(name: string) {
  return normalizeText(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
