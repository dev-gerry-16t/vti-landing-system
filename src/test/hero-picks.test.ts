import { describe, expect, it } from "vitest";

import { mapKnowledgeRows } from "@/lib/catalog-map";
import { buildHeroPicks } from "@/lib/hero-picks";

const products = mapKnowledgeRows(
  [
    {
      name: "Lavanda",
      slug: "lavanda",
      line_name: "Esencias",
      category_name: "Esencias hidrosolubles",
      category_slug: "esencias-hidrosolubles",
      presentations: [
        { sku: "EH-0109-1LTS", presentacion: "Litro 1 L", cantidad: 1, unidad: "L", precio_sin_iva: 225, imagen: "EH-0109-1LTS.jpg" },
      ],
    },
    {
      name: "Alcohol Etílico de Caña",
      slug: "alcohol-etilico",
      line_name: "Materia prima",
      category_name: "Solventes y alcoholes",
      category_slug: "solventes-y-alcoholes",
      presentations: [
        { sku: "MS-0287-1LTS", presentacion: "Litro 1 L", cantidad: 1, unidad: "L", precio_sin_iva: 35 },
        { sku: "MS-0287-200LTS", presentacion: "Tambo 200 L", cantidad: 200, unidad: "L", precio_sin_iva: 6000 },
      ],
    },
  ],
  "https://example.supabase.co",
);

describe("buildHeroPicks", () => {
  it("respeta el orden pedido y elige la presentación exacta", () => {
    const picks = buildHeroPicks(products, ["MS-0287-200LTS", "EH-0109-1LTS"]);
    expect(picks.map((p) => p.sku)).toEqual(["MS-0287-200LTS", "EH-0109-1LTS"]);
    expect(picks[0]).toMatchObject({ nombre: "Alcohol Etílico de Caña", precio: 6000, mayoreo: true });
    expect(picks[0]?.presentacion).toBe("Tambo · 200 Lt");
    expect(picks[1]).toMatchObject({ mayoreo: false, precio: 225 });
    expect(picks[1]?.imagen).toContain("/sku-images/EH-0109-1LTS.jpg");
  });

  it("salta los SKU que no están publicados", () => {
    expect(buildHeroPicks(products, ["NO-EXISTE", "MS-0287-1LTS"]).map((p) => p.sku)).toEqual(["MS-0287-1LTS"]);
  });
});
