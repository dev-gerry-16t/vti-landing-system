import { describe, expect, it } from "vitest";
import fixtures from "./fixtures/catalog.json";
import {
  defaultCatalogSearch,
  eligibleVariants,
  getProducts,
  productSchema,
  quantityValue,
  safeLimit,
  searchElsewhere,
  searchSchema,
  validateCatalogSearch,
} from "@/lib/catalog";
import { quoteUrl } from "@/config/site";

const products = fixtures.map((p) => productSchema.parse(p));
const filters = (patch: Partial<typeof defaultCatalogSearch>) => ({
  ...defaultCatalogSearch,
  ...patch,
});

describe("Catálogo VALMARTI", () => {
  it("busca nombres sin distinguir acentos ni mayúsculas", () => {
    expect(getProducts(products, filters({ q: "BAMBU" })).map((p) => p.id)).toEqual(["ESH-024"]);
  });
  it("conserva claves con ceros iniciales y busca por clave", () => {
    expect(getProducts(products, filters({ q: "008" })).map((p) => p.nombre)).toEqual(["Alaska"]);
    expect(getProducts(products, filters({ q: "591" })).map((p) => p.nombre)).toEqual(["212"]);
  });
  it("spec 011: busca lo mismo fuera de la categoría y agrupa por categoría", () => {
    const bambu = products.find((p) => p.id === "ESH-024")!;
    expect(getProducts(products, filters({ q: "bambu" }), "colorantes")).toEqual([]);
    expect(searchElsewhere(products, "bambu")).toEqual({
      total: 1,
      categories: [{ slug: bambu.categoria_slug, name: bambu.categoria, count: 1 }],
    });
    const all = searchElsewhere(products, "a");
    expect(all.categories.reduce((sum, c) => sum + c.count, 0)).toBe(all.total);
    expect(all.categories.map((c) => c.count)).toEqual([...all.categories.map((c) => c.count)].sort((x, y) => y - x));
  });
  it("spec 011: sin texto o sin coincidencias no sugiere nada", () => {
    expect(searchElsewhere(products, "  ")).toEqual({ total: 0, categories: [] });
    expect(searchElsewhere(products, "zzzz-no-existe")).toEqual({ total: 0, categories: [] });
  });
  it("filtra por categoría real del CSV", () => {
    expect(getProducts(products, defaultCatalogSearch, "colorantes").map((p) => p.nombre)).toEqual(["Azul"]);
  });
  it("limita los resultados a la línea seleccionada", () => {
    expect(
      getProducts(products, filters({ line: "Materia prima" }))
        .map((p) => p.id)
        .sort(),
    ).toEqual(["MP-001", "MP-025"]);
  });
  it("menudeo/mayoreo y unidad deben coincidir en la misma presentación", () => {
    const adbs = products.find((p) => p.id === "MP-001");
    if (!adbs) throw new Error("Falta ADBS en la muestra");
    expect(eligibleVariants(adbs, filters({ sale: "wholesale", unit: "Lt" }))).toEqual([]);
    expect(eligibleVariants(adbs, filters({ sale: "wholesale", unit: "Kg" })).map((v) => v.sku)).toEqual([
      "MP-001-TAM220",
    ]);
  });
  it("el rango de precio filtra las presentaciones que se muestran, no otro precio del mismo producto", () => {
    const lauril = products.find((p) => p.id === "MP-025");
    if (!lauril) throw new Error("Falta Lauril");
    expect(eligibleVariants(lauril, filters({ min: "4000", max: "5000" })).map((v) => v.precio)).toEqual([4400]);
    expect(getProducts(products, filters({ min: "4000", max: "5000" })).map((p) => p.id)).toEqual(["MP-025"]);
  });
  it("ordena por menor y mayor precio de las presentaciones elegibles", () => {
    const byPrice = getProducts(products, filters({ sort: "price-asc" }));
    expect(byPrice[0]?.id).toBe("ENV-002");
    expect(getProducts(products, filters({ sort: "price-desc" }))[0]?.id).toBe("COL-003");
  });
  it("ordena por nombre A–Z y devuelve vacío para búsquedas sin resultado", () => {
    expect(getProducts(products, filters({ sort: "name", q: "a" })).map((p) => p.nombre)).toEqual([
      "ADBS 96% Lineal",
      "Alaska",
      "Azul",
      "Bambú",
      "Envase Alcoholera 1 Lt",
      "Lauril Less 28%",
      "Lavanda",
    ]);
    expect(getProducts(products, filters({ q: "producto inexistente" }))).toEqual([]);
  });
  it("carga lotes de 24 y acota límites inválidos", () => {
    expect(safeLimit(24, 327)).toBe(24);
    expect(safeLimit(48, 327)).toBe(48);
    expect(safeLimit(-1, 327)).toBe(24);
    expect(safeLimit(9999, 327)).toBe(327);
  });
  it("valida parámetros externos, conserva claves numéricas y asigna valores seguros", () => {
    expect(validateCatalogSearch({ q: 591, sale: [], limit: "wrong" })).toEqual(filters({ q: "591" }));
    expect(validateCatalogSearch({ q: "Lavanda", view: "list", limit: 48 })).toEqual(
      filters({ q: "Lavanda", view: "list", limit: 48 }),
    );
  });
  it("conserva los datos de búsqueda y vista en el estado de URL", () => {
    expect(searchSchema.parse({ q: "Lavanda", sale: "wholesale", view: "list", limit: 48 })).toEqual(
      filters({ q: "Lavanda", sale: "wholesale", view: "list", limit: 48 }),
    );
  });
  it("las cantidades de presentaciones son enteros positivos", () => {
    expect(quantityValue(0)).toBe(1);
    expect(quantityValue(-8)).toBe(1);
    expect(quantityValue(2.7)).toBe(2);
    expect(quantityValue(3)).toBe(3);
  });
  it("respeta el IVA de cada presentación sin atribuir IVA incluido a las esencias", () => {
    expect(products.find((p) => p.id === "ESH-109")?.variantes[0]?.precio_antes_de_iva).toBe(false);
    expect(products.find((p) => p.id === "MP-025")?.variantes[0]?.precio_antes_de_iva).toBe(true);
  });
  it("cotiza con el producto y presentación, sin perder la clave y cantidad", () => {
    const url = new URL(
      quoteUrl("Lavanda (clave 182), 3 presentación(es) de Litro · 1 Lt, SKU ESH-109-LT1"),
    );
    expect(url.searchParams.get("text")).toBe(
      "Hola VALMARTI, me interesa cotizar Lavanda (clave 182), 3 presentación(es) de Litro · 1 Lt, SKU ESH-109-LT1.",
    );
  });
});
