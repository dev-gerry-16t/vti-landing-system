import { describe, expect, it } from "vitest";

import { mapKnowledgeRows } from "@/lib/catalog-map";
import { thanksProducts } from "@/lib/thanks";

const row = (name: string, slug: string, category: string, sku: string) => ({
  name,
  slug,
  line_name: "Esencias",
  category_name: category,
  category_slug: category,
  presentations: [{ sku, presentacion: "Litro 1 L", cantidad: 1, unidad: "L", precio_sin_iva: 100 }],
});

const products = mapKnowledgeRows(
  [
    row("Lavanda", "lavanda", "esencias-hidrosolubles", "EH-0109-1LTS"),
    row("Coco", "coco", "esencias-hidrosolubles", "EH-0110-1LTS"),
    row("Alcohol", "alcohol", "solventes-y-alcoholes", "MS-0287-1LTS"),
  ],
  "https://example.supabase.co",
);

describe("thanksProducts", () => {
  it("usa las categorías elegidas, en el orden del catálogo y con límite", () => {
    const result = thanksProducts(products, ["esencias-hidrosolubles"], ["MS-0287-1LTS"], 1);
    expect(result.fromInterests).toBe(true);
    expect(result.products.map((p) => p.nombre)).toEqual([products.find((p) => p.categoria_slug === "esencias-hidrosolubles")?.nombre]);
  });

  it("sin intereses, o sin productos en ellos, usa los de heroPicks sin repetir", () => {
    const none = thanksProducts(products, [], ["MS-0287-1LTS", "EH-0109-1LTS", "MS-0287-1LTS", "NO-EXISTE"]);
    expect(none.fromInterests).toBe(false);
    expect(none.products.map((p) => p.nombre)).toEqual(["Alcohol", "Lavanda"]);
    const empty = thanksProducts(products, ["colores-en-polvo"], ["EH-0110-1LTS"]);
    expect(empty.products.map((p) => p.nombre)).toEqual(["Coco"]);
  });
});
