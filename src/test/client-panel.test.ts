import { describe, expect, it } from "vitest";

import { initials, parseCustomer, parseQuoteLines, parseQuotes, shortDate } from "@/lib/client-panel";

describe("parseQuotes", () => {
  it("lee las filas de my_quotes y descarta las incompletas", () => {
    const rows = [
      {
        id: "a",
        folio: "COT-2026-0020",
        created_at: "2026-12-15T16:48:46Z",
        valid_until: "2026-12-25T23:59:59Z",
        estado: "VENCIDA",
        total: "33118.00",
        public_code: "5a69e685-b827-4ac5-b81b-c30e16de5722",
        item_count: 2,
      },
      { id: "b", folio: "", public_code: "x" },
      null,
      "texto",
    ];
    expect(parseQuotes(rows)).toEqual([
      {
        id: "a",
        folio: "COT-2026-0020",
        createdAt: "2026-12-15T16:48:46Z",
        validUntil: "2026-12-25T23:59:59Z",
        estado: "VENCIDA",
        total: 33118,
        publicCode: "5a69e685-b827-4ac5-b81b-c30e16de5722",
        itemCount: 2,
        orderFolio: "",
        pago: null,
      },
    ]);
  });

  it("pagada trae el folio del pedido y el estado del comprobante", () => {
    const [paid, review] = parseQuotes([
      { id: "a", folio: "F1", public_code: "c", estado: "PAGADA", order_folio: "VAL-2026-0002" },
      { id: "b", folio: "F2", public_code: "d", estado: "VIGENTE", pago: "EN_REVISION" },
    ]);
    expect(paid).toMatchObject({ estado: "PAGADA", orderFolio: "VAL-2026-0002", pago: null });
    expect(review).toMatchObject({ estado: "VIGENTE", pago: "EN_REVISION" });
  });

  it("un estado desconocido se toma como vigente", () => {
    expect(parseQuotes([{ id: "a", folio: "F", public_code: "c", estado: "OTRO" }])[0].estado).toBe("VIGENTE");
  });

  it("no truena con algo que no es lista", () => {
    expect(parseQuotes(null)).toEqual([]);
  });
});

describe("parseCustomer", () => {
  it("quita el +52 y usa el correo de la cuenta si falta", () => {
    expect(parseCustomer({ id: null, name: "Ana", phone: "+525512345678", email: null }, "ana@x.mx")).toEqual({
      name: "Ana",
      phone: "5512345678",
      email: "ana@x.mx",
      company: "",
      city: "",
    });
  });
});

describe("parseQuoteLines", () => {
  it("deja SKU y cantidad entera positiva", () => {
    expect(
      parseQuoteLines([
        { sku: "MT-1", quantity: 3, product: "X" },
        { sku: "MT-2", quantity: "2.0" },
        { sku: "MT-3", quantity: 0 },
        { quantity: 1 },
      ]),
    ).toEqual([
      { sku: "MT-1", quantity: 3 },
      { sku: "MT-2", quantity: 2 },
    ]);
  });
});

describe("formatos", () => {
  it("fecha corta en la hora de México", () => {
    expect(shortDate("2026-12-15T16:48:46Z")).toBe("15 dic 2026");
    // 02:00 UTC del 16 todavía es el 15 en la Ciudad de México.
    expect(shortDate("2026-12-16T02:00:00Z")).toBe("15 dic 2026");
    expect(shortDate("no es fecha")).toBe("");
  });

  it("iniciales", () => {
    expect(initials("Gerardo Aldair Gonzalez")).toBe("GA");
    expect(initials("ana@correo.com")).toBe("A");
    expect(initials("")).toBe("?");
  });
});
