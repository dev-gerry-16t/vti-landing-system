import { describe, expect, it } from "vitest";

import { mapKnowledgeRows, skuImageUrl } from "@/lib/catalog-map";
import { findPublishedSku, presentation, siblingVariants, skuDocumentTitle, skuHref } from "@/lib/catalog";

describe("Catálogo desde product_knowledge", () => {
  it("arma una tarjeta por presentación, con clave, slug y precio de ese SKU", () => {
    const cards = mapKnowledgeRows([
      {
        product_code: "0001",
        name: "212",
        slug: "212",
        line_name: "Esencias",
        category_name: "Esencias hidrosolubles",
        category_slug: "esencias-hidrosolubles",
        supplier_code: "591",
        physical_form: "Líquido",
        what_it_is: "Aromas que se mezclan en fórmulas con agua.",
        uses: "Dar olor al producto terminado.",
        how_to_use: "Se agrega al preparar el lote.",
        business_opportunity: "El cliente compra el aroma y vende el producto terminado.",
        presentations: [
          {
            sku_id: "53f95217-3622-4218-9061-a375d13fc832",
            sku: "EH-0001-1LTS",
            slug: "esencias-hidrosolubles-212-1litro",
            presentacion: "Litro 1 L",
            cantidad: 1,
            unidad: "L",
            precio_sin_iva: 250,
            precio_por_unidad: 250,
          },
          {
            sku_id: "41b956f4-1bc0-484e-8f84-71df8388d145",
            sku: "EH-0001-25LTS",
            slug: "esencias-hidrosolubles-212-25litros",
            presentacion: "Pieza 25 L",
            cantidad: 25,
            unidad: "L",
            precio_sin_iva: 6047,
            precio_por_unidad: 241.88,
          },
        ],
      },
    ]);

    expect(cards).toHaveLength(2);
    expect(cards[0]).toMatchObject({
      id: "EH-0001-1LTS",
      nombre: "212",
      clave: "591",
      categoria: "Esencias hidrosolubles",
      categoria_slug: "esencias-hidrosolubles",
      precio_desde: 250,
      product_code: "0001",
      que_es: "Aromas que se mezclan en fórmulas con agua.",
      para_que_sirve: "Dar olor al producto terminado.",
      como_se_usa: "Se agrega al preparar el lote.",
      como_se_vende: "El cliente compra el aroma y vende el producto terminado.",
    });
    expect(cards[0]).not.toHaveProperty("dosage");
    expect(cards[0]?.variantes).toHaveLength(1);
    expect(cards[0]?.variantes[0]).toMatchObject({
      sku: "EH-0001-1LTS",
      presentacion: "Litro",
      contenido: 1,
      unidad: "Lt",
      precio: 250,
      mayoreo: false,
      precio_antes_de_iva: true,
      slug: "esencias-hidrosolubles-212-1litro",
    });
    expect(skuHref(cards[0]!)).toBe(
      "/catalogo/esencias-hidrosolubles/EH-0001-1LTS/esencias-hidrosolubles-212-1litro",
    );
    expect(skuHref(cards[0]!, cards[0]!.variantes[0]!, { q: "pino", view: "list", sort: "featured" })).toBe(
      "/catalogo/esencias-hidrosolubles/EH-0001-1LTS/esencias-hidrosolubles-212-1litro?q=pino&view=list",
    );
    expect(skuDocumentTitle(cards[1]!, cards[1]!.variantes[0]!)).toBe(
      "212 · Pieza · capacidad 25 Lt | VALMARTI · Soluciones Químicas",
    );
    expect(siblingVariants(cards, cards[0]!).map((variant) => variant.sku)).toEqual([
      "EH-0001-1LTS",
      "EH-0001-25LTS",
    ]);
    expect(findPublishedSku(cards, "eh-0001-25lts")?.id).toBe("EH-0001-25LTS");
    expect(presentation(cards[0]!.variantes[0]!)).toBe("Litro · 1 Lt");
    expect(cards[1]?.variantes[0]).toMatchObject({
      sku: "EH-0001-25LTS",
      presentacion: "Pieza",
      precio: 6047,
      mayoreo: false,
    });
    expect(JSON.stringify(cards)).not.toContain("sku_id");
    expect(JSON.stringify(cards)).not.toContain("53f95217-3622-4218-9061-a375d13fc832");
  });

  it("marca mayoreo en tambo y bulto, y omite la línea Envases", () => {
    const cards = mapKnowledgeRows([
      {
        name: "Abrillantador Óptico",
        slug: "abrillantador-optico",
        line_name: "Materia prima",
        category_name: "Aditivos y acabados",
        category_slug: "aditivos-y-acabados",
        supplier_code: null,
        physical_form: "Polvo",
        presentations: [
          {
            sku: "MA-0283-1KG",
            presentacion: "Kilo 1 kg",
            cantidad: 1,
            unidad: "KG",
            precio_sin_iva: 380,
            precio_por_unidad: 380,
          },
          {
            sku: "MA-0283-25KG",
            presentacion: "Bulto 25 kg",
            cantidad: 25,
            unidad: "KG",
            precio_sin_iva: 8044,
            precio_por_unidad: 321.76,
          },
        ],
      },
      {
        name: "Envase Alcoholera 1 Lt",
        slug: "envase-alcoholera-1-lt",
        line_name: "Envases",
        category_name: "Cubetas y botellas",
        category_slug: "cubetas-y-botellas",
        supplier_code: "",
        physical_form: "Envase",
        presentations: [
          {
            sku: "EV-0001-1LTS",
            presentacion: "Pieza 1 L",
            cantidad: 1,
            unidad: "L",
            precio_sin_iva: 10,
            precio_por_unidad: null,
          },
        ],
      },
    ]);

    expect(cards.map((card) => card.id)).toEqual(["MA-0283-1KG", "MA-0283-25KG"]);
    expect(cards[0]?.variantes[0]).toMatchObject({ presentacion: "Kilo", unidad: "Kg", mayoreo: false });
    expect(cards[1]?.variantes[0]).toMatchObject({ presentacion: "Bulto", unidad: "Kg", mayoreo: true });
    expect(cards.some((card) => card.linea === "Envases")).toBe(false);
  });

  it("usa la foto del SKU y deja la ilustración cuando no hay archivo", () => {
    const base = "https://ejemplo.supabase.co";
    const cards = mapKnowledgeRows(
      [
        {
          name: "212",
          slug: "212",
          line_name: "Esencias",
          category_name: "Esencias hidrosolubles",
          category_slug: "esencias-hidrosolubles",
          supplier_code: "591",
          physical_form: "Líquido",
          image_url: "https://producto.example/no-usar.jpg",
          presentations: [
            {
              sku_id: "53f95217-3622-4218-9061-a375d13fc832",
              sku: "EH-0001-1LTS",
              slug: "esencias-hidrosolubles-212-1litro",
              presentacion: "Litro 1 L",
              cantidad: 1,
              unidad: "L",
              precio_sin_iva: 250,
              precio_por_unidad: 250,
              imagen: "EH-0001-1LTS.png",
              imagen_actualizada: "2026-12-09T22:14:04.499Z",
            },
            {
              sku: "EH-0001-25LTS",
              presentacion: "Pieza 25 L",
              cantidad: 25,
              unidad: "L",
              precio_sin_iva: 6047,
              precio_por_unidad: 241.88,
              imagen: null,
            },
          ],
        },
      ],
      base,
    );

    expect(cards[0]?.imagen).toBe(
      skuImageUrl(base, "EH-0001-1LTS.png", "2026-12-09T22:14:04.499Z"),
    );
    expect(cards[0]?.variantes[0]?.imagen).toBe(cards[0]?.imagen);
    expect(cards[0]?.imagen).toContain("/storage/v1/object/public/sku-images/EH-0001-1LTS.png?v=");
    expect(cards[1]?.imagen).toBeUndefined();
    expect(JSON.stringify(cards)).not.toContain("sku_id");
  });
});
