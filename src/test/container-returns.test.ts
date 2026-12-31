import { describe, expect, it } from "vitest";

import {
  containerKind,
  containerLabel,
  containerModeOf,
  countsForMode,
  containerCreditPreview,
  containerReturnsPayload,
  containerWord,
  parseCheckout,
  type CheckoutData,
} from "@/lib/checkout";

const raw = {
  state: "OPEN",
  quote: {
    folio: "COT-2026-0040",
    subtotal: 52310,
    tax: 8369.6,
    total: 60679.6,
    items: [
      {
        sku: "MD-0285-200LTS", product: "Aceite de Pino 55%", presentation: "Tambo 200 L", quantity: 2,
        unit_price: 20950, line_subtotal: 41900, line_tax: 6704, quote_item_id: "a",
        container_exchange: true, container_name: "Tambo 200 Lts", container_price: "450.0000", containers_returned: 1,
      },
      {
        sku: "MU-0298-20KG", product: "Emulsión de Silicón", presentation: "Cubeta 20 kg", quantity: 1,
        unit_price: 2250, line_subtotal: 2250, line_tax: 360, quote_item_id: "b",
        container_exchange: true, container_name: "Envase Cubeta - 19 kg", container_price: 100, containers_returned: 0,
      },
      {
        sku: "MT-0307-170KG", product: "Lauril N70 Chino", presentation: "Olla 170 kg", quantity: 1,
        unit_price: 8160, line_subtotal: 8160, line_tax: 1305.6, quote_item_id: "c",
        container_exchange: false, container_name: null, container_price: null, containers_returned: 0,
      },
    ],
  },
  account: {},
  options: { methods: [] },
  checkout: {
    fulfillment: "PICKUP", container_returns_allowed: true, container_credit: "450.0000", container_credit_tax: 72,
    delivery_fee: 0, delivery_tax: 0, amount_due: 60157.6, freight_quotes: [],
  },
  last_attempt: null,
};

const view = parseCheckout(raw) as CheckoutData;
const items = view.quote.items;

describe("envase a cambio en el checkout", () => {
  it("lee las partidas a cambio y el descuento", () => {
    expect(items.map((i) => i.containerExchange)).toEqual([true, true, false]);
    expect(items[0]).toMatchObject({ lineSubtotal: 41900, quoteItemId: "a", containerPrice: 450, taxRate: 0.16, containersReturned: 1 });
    expect(view.checkout).toMatchObject({ containerReturnsAllowed: true, containerCredit: 450, containerCreditTax: 72, amountDue: 60157.6 });
  });

  it("un checkout viejo sin envases queda sin cambio", () => {
    const old = parseCheckout({ ...raw, checkout: { fulfillment: "PICKUP", amount_due: 10 } }) as CheckoutData;
    expect(old.checkout).toMatchObject({ containerReturnsAllowed: false, containerCredit: 0, containerCreditTax: 0 });
  });

  it("manda solo partidas a cambio, en piezas enteras de 1 a la cantidad", () => {
    expect(containerReturnsPayload(items, { a: 5, b: 0, c: 1 })).toEqual([{ quote_item_id: "a", quantity: 2 }]);
    expect(containerReturnsPayload(items, { a: 1.7, b: 1 })).toEqual([
      { quote_item_id: "a", quantity: 1 },
      { quote_item_id: "b", quantity: 1 },
    ]);
    expect(containerReturnsPayload(items, {})).toEqual([]);
  });

  it("calcula el descuento antes de IVA y con IVA, como la base", () => {
    expect(containerCreditPreview(items, { a: 2, b: 1 })).toEqual({ credit: 1000, withTax: 1160, pieces: 3 });
    expect(containerCreditPreview(items, { c: 1 })).toEqual({ credit: 0, withTax: 0, pieces: 0 });
  });

  it("nombra los envases", () => {
    expect(containerWord("Tambo 200 Lts", 2)).toBe("2 tambos");
    expect(containerWord("Olla 200 Lts", 1)).toBe("1 olla");
    expect(containerWord("Envase Cubeta - 19 kg", 3)).toBe("3 cubetas");
    expect(containerWord("Porrón 20 Lts", 2)).toBe("2 porrones");
  });

  it("nombra y reconoce el envase para la tarjeta", () => {
    expect(containerLabel("Tambo 200 Lts")).toBe("Tambo de 200 litros");
    expect(containerLabel("Envase Cubeta - 19 kg")).toBe("Cubeta de 19 kg");
    expect(containerLabel("Porrón 25 Lts")).toBe("Porrón de 25 litros");
    expect(containerLabel("Olla 200 Lts")).toBe("Olla de 200 litros");
    expect(containerKind("Envase Cubeta - 19 kg")).toBe("cubeta");
    expect(containerKind("Porrón 25 Lts")).toBe("porron");
    expect(containerKind("Caja")).toBe("envase");
  });

  it("lee la respuesta guardada y arma los envases según la respuesta", () => {
    expect(containerModeOf(items)).toBe("some");
    const none = items.map((i) => ({ ...i, containersReturned: 0 }));
    expect(containerModeOf(none)).toBe("none");
    const all = items.map((i) => ({ ...i, containersReturned: i.quantity }));
    expect(containerModeOf(all)).toBe("all");
    expect(countsForMode(items, "all", {})).toEqual({ a: 2, b: 1 });
    expect(countsForMode(items, "none", { a: 2 })).toEqual({ a: 0, b: 0 });
    expect(countsForMode(items, "some", { a: 9, b: -1 })).toEqual({ a: 2, b: 0 });
  });
});
