import { describe, expect, it } from "vitest";

import { buildWhatsAppUrl, quoteMessage, quoteUrl } from "@/config/site";
import {
  buildContactMessage,
  contactPayload,
  contactSchema,
  interestCatalogSlugs,
  thanksHref,
} from "@/lib/contact";

describe("Enlaces de WhatsApp", () => {
  it("usa el número comercial 56 3708 1687", () => {
    expect(buildWhatsAppUrl()).toBe("https://wa.me/525637081687");
  });

  it("prellena el mensaje de cotización con la categoría, codificado en URL", () => {
    expect(quoteMessage("Esencias hidrosolubles")).toBe(
      "Hola VALMARTI, me interesa cotizar Esencias hidrosolubles.",
    );
    expect(quoteUrl("Esencias hidrosolubles")).toBe(
      "https://wa.me/525637081687?text=Hola%20VALMARTI%2C%20me%20interesa%20cotizar%20Esencias%20hidrosolubles.",
    );
  });
});

describe("Formulario de contacto", () => {
  const base = {
    nombre: "Ana López",
    empresa: "",
    ciudad: "Puebla",
    whatsapp: "55 1234 5678",
    tipo: "Fabricante" as const,
    productos: ["colorantes-en-polvo", "esencias-hidrosolubles", "no-existe"],
    mensaje: "Necesito 40 L.",
  };

  it("incluye todos los datos capturados y omite los vacíos", () => {
    const text = buildContactMessage(contactSchema.parse(base));
    expect(text).toContain("Nombre: Ana López");
    expect(text).toContain("Ciudad/Estado: Puebla");
    expect(text).toContain("WhatsApp: 55 1234 5678");
    expect(text).toContain("Tipo de cliente: Fabricante");
    expect(text).toContain("Productos de interés: Colorantes en polvo, Esencias hidrosolubles");
    expect(text).toContain("Mensaje: Necesito 40 L.");
    expect(text).not.toContain("Empresa:");
  });

  it("rechaza un nombre vacío y un WhatsApp inválido", () => {
    expect(contactSchema.safeParse({ ...base, nombre: "" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...base, whatsapp: "123" }).success).toBe(false);
  });

  it("arma el cuerpo de web-contact con el tipo en mayúsculas y solo intereses conocidos", () => {
    const payload = contactPayload(contactSchema.parse(base));
    expect(payload).toEqual({
      name: "Ana López",
      company: "",
      city: "Puebla",
      phone: "55 1234 5678",
      customer_type: "FABRICANTE",
      interests: ["colorantes-en-polvo", "esencias-hidrosolubles"],
      message: "Necesito 40 L.",
    });
  });

  it("lleva a Gracias solo con id de categoría, sin datos personales", () => {
    expect(thanksHref(["colorantes-en-polvo", "x"])).toBe("/gracias?intereses=colorantes-en-polvo");
    expect(thanksHref([])).toBe("/gracias");
  });
});

describe("Intereses de Gracias", () => {
  it("pasa los id a categorías del catálogo sin repetir", () => {
    expect(interestCatalogSlugs("quimicos-para-alberca,blanqueadores-y-alcalis,colorantes-en-polvo")).toEqual([
      "alcalinos-cloro-y-oxidantes",
      "colores-en-polvo",
    ]);
  });

  it("ignora lo desconocido o vacío", () => {
    expect(interestCatalogSlugs("<script>,,")).toEqual([]);
    expect(interestCatalogSlugs(undefined)).toEqual([]);
    expect(interestCatalogSlugs(["esencias-corazon", "perlas-aromaticas"])).toEqual(["esencias-corazon", "perlas-aromaticas"]);
  });
});
