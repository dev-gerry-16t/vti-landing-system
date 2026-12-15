import { describe, expect, it } from "vitest";

import { emptyQuoteRequest, normalizeMxPhone, quoteErrorMessage, quotePayload, validateQuoteRequest } from "@/lib/quote-request";

const valid = { ...emptyQuoteRequest, nombre: "Ana López", whatsapp: "55 1234 5678", correo: " Ana@Correo.MX " };

describe("normalizeMxPhone", () => {
  it("deja 10 dígitos", () => {
    expect(normalizeMxPhone("55 1234-5678")).toBe("5512345678");
    expect(normalizeMxPhone("+52 55 1234 5678")).toBe("5512345678");
    expect(normalizeMxPhone("521 55 1234 5678")).toBe("5512345678");
    expect(normalizeMxPhone("12345")).toBeNull();
  });
});

describe("validateQuoteRequest", () => {
  it("acepta nombre, WhatsApp y correo", () => {
    const result = validateQuoteRequest(valid);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.correo).toBe("ana@correo.mx");
  });

  it("marca los obligatorios", () => {
    const result = validateQuoteRequest(emptyQuoteRequest);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(["correo", "nombre", "whatsapp"]);
  });
});

describe("quotePayload", () => {
  it("manda solo SKU y cantidades, y omite los opcionales vacíos", () => {
    const payload = quotePayload(valid, [{ sku: "ESE-001", quantity: 3 }]);
    expect(payload.items).toEqual([{ sku: "ESE-001", quantity: 3 }]);
    expect(payload.customer).toEqual({
      name: "Ana López",
      phone: "5512345678",
      email: "ana@correo.mx",
      company: undefined,
      city: undefined,
      notes: undefined,
    });
  });
});

describe("quoteErrorMessage", () => {
  it("traduce el límite y los SKU sin precio", () => {
    expect(quoteErrorMessage(429)).toMatch(/una hora/);
    expect(quoteErrorMessage(400, "Este SKU no tiene precio vigente")).toMatch(/Revisa tu carrito/);
    expect(quoteErrorMessage(400, "Escribe tu nombre")).toBe("Escribe tu nombre");
    expect(quoteErrorMessage(500)).toMatch(/No pudimos guardar/);
  });
});
