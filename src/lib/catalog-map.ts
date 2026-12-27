import type { Product, Variant } from "@/lib/catalog";

const WHOLESALE = new Set(["Tambo", "Bulto", "Cubeta", "Caja", "Olla", "Cuñete", "Contenedor"]);

export const ENVASE_CATEGORY_SLUGS = ["cubetas-y-botellas", "porrones", "tambos-y-ollas"] as const;

export type KnowledgePresentation = {
  sku?: unknown;
  sku_id?: unknown;
  slug?: unknown;
  presentacion?: unknown;
  cantidad?: unknown;
  unidad?: unknown;
  precio_sin_iva?: unknown;
  precio_por_unidad?: unknown;
  imagen?: unknown;
  imagen_actualizada?: unknown;
};

export type KnowledgeRow = {
  product_code?: unknown;
  name?: unknown;
  slug?: unknown;
  line_name?: unknown;
  category_name?: unknown;
  category_slug?: unknown;
  supplier_code?: unknown;
  physical_form?: unknown;
  image_url?: unknown;
  presentations?: unknown;
  what_it_is?: unknown;
  uses?: unknown;
  how_to_use?: unknown;
  business_opportunity?: unknown;
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function amount(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function unitLabel(code: string) {
  if (code === "L") return "Lt";
  if (code === "KG") return "Kg";
  if (code === "PZA") return "Pza";
  return code;
}

export function shortPresentation(name: string) {
  const first = name.trim().split(/\s+/)[0];
  return first || name;
}

function isWholesale(presentation: string) {
  return WHOLESALE.has(shortPresentation(presentation));
}

export function skuImageUrl(base: string, path: string, version = "") {
  const file = path.trim();
  const origin = base.trim().replace(/\/$/, "");
  if (!origin || !file) return "";
  const url = `${origin}/storage/v1/object/public/sku-images/${encodeURIComponent(file)}`;
  return version.trim() ? `${url}?v=${encodeURIComponent(version.trim())}` : url;
}

function mapVariant(raw: KnowledgePresentation, imageBase = ""): Variant | null {
  const sku = text(raw.sku);
  const presentation = text(raw.presentacion);
  const quantity = amount(raw.cantidad);
  const price = amount(raw.precio_sin_iva);
  if (!sku || !presentation || quantity === null || price === null) return null;
  const unitPrice = amount(raw.precio_por_unidad);
  const slug = text(raw.slug);
  const image = skuImageUrl(imageBase, text(raw.imagen), text(raw.imagen_actualizada));
  return {
    sku,
    presentacion: shortPresentation(presentation),
    contenido: quantity,
    unidad: unitLabel(text(raw.unidad)),
    precio: price,
    precio_por_unidad: unitPrice,
    mayoreo: isWholesale(presentation),
    envase_a_cambio: false,
    precio_antes_de_iva: true,
    ...(slug ? { slug } : {}),
    ...(image ? { imagen: image } : {}),
  };
}

export function mapKnowledgeRows(rows: KnowledgeRow[], imageBase = ""): Product[] {
  const cards: Product[] = [];
  for (const row of rows) {
    const line = text(row.line_name);
    const categorySlug = text(row.category_slug);
    if (line === "Envases" || ENVASE_CATEGORY_SLUGS.includes(categorySlug as (typeof ENVASE_CATEGORY_SLUGS)[number])) {
      continue;
    }
    const name = text(row.name);
    const slug = text(row.slug);
    if (!name || !slug || !categorySlug) continue;
    const presentations = Array.isArray(row.presentations) ? row.presentations : [];
    const productCode = text(row.product_code);
    const guide = {
      ...(text(row.what_it_is) ? { que_es: text(row.what_it_is) } : {}),
      ...(text(row.uses) ? { para_que_sirve: text(row.uses) } : {}),
      ...(text(row.how_to_use) ? { como_se_usa: text(row.how_to_use) } : {}),
      ...(text(row.business_opportunity) ? { como_se_vende: text(row.business_opportunity) } : {}),
    };
    presentations.forEach((item, index) => {
      if (!item || typeof item !== "object") return;
      const presentation = item as KnowledgePresentation;
      const variant = mapVariant(presentation, imageBase);
      if (!variant) return;
      cards.push({
        id: variant.sku,
        slug,
        nombre: name,
        linea: line,
        categoria: text(row.category_name),
        categoria_slug: categorySlug,
        clave: text(row.supplier_code),
        tipo: text(row.physical_form),
        precio_desde: variant.precio,
        variantes: [variant],
        orden: index,
        ...(productCode ? { product_code: productCode } : {}),
        ...(variant.imagen ? { imagen: variant.imagen } : {}),
        ...guide,
      });
    });
  }
  return cards;
}
