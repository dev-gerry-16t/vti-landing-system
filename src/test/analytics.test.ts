import { afterEach, describe, expect, it, vi } from "vitest";

import { itemsTotal, track, trackItems, trackQuoteSent } from "@/lib/analytics";

const item = {
  sku: "SKU-1",
  nombre: "Lavanda",
  categoria: "Esencias hidrosolubles",
  presentacion: "1 L",
  precio: 120.5,
  quantity: 3,
};

function withGtag() {
  const gtag = vi.fn();
  vi.stubGlobal("window", { gtag });
  return gtag;
}

describe("Analítica GA4 (spec 012)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("no hace nada sin la etiqueta cargada", () => {
    vi.stubGlobal("window", {});
    expect(() => track("chat_marti_abierto")).not.toThrow();
  });

  it("suma el total en MXN con dos decimales", () => {
    expect(itemsTotal([item, { ...item, sku: "SKU-2", precio: 0.1, quantity: 3 }])).toBe(361.8);
  });

  it("manda los renglones con los nombres de GA4", () => {
    const gtag = withGtag();
    trackItems("add_to_cart", [item]);
    expect(gtag).toHaveBeenCalledWith("event", "add_to_cart", {
      currency: "MXN",
      value: 361.5,
      items: [
        {
          item_id: "SKU-1",
          item_name: "Lavanda",
          item_category: "Esencias hidrosolubles",
          item_variant: "1 L",
          price: 120.5,
          quantity: 3,
        },
      ],
    });
  });

  it("la cotización enviada no lleva datos personales", () => {
    const gtag = withGtag();
    trackQuoteSent([item]);
    expect(gtag).toHaveBeenCalledWith("event", "generate_lead", {
      currency: "MXN",
      value: 361.5,
      lead_source: "web_carrito",
    });
  });
});
