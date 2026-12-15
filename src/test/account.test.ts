import { describe, expect, it } from "vitest";

import { firstName, normalizeCode, normalizeEmail, safeNext } from "@/lib/account";

describe("safeNext", () => {
  it("acepta rutas internas", () => {
    expect(safeNext("/carrito?cotizar=1")).toBe("/carrito?cotizar=1");
    expect(safeNext("/cliente/cotizaciones")).toBe("/cliente/cotizaciones");
  });

  it("rechaza otros sitios y rutas de acceso", () => {
    for (const bad of [null, "", "https://otro.com", "//otro.com", "/\\otro.com", "cliente", "/auth/confirm", "/cliente/entrar"]) {
      expect(safeNext(bad)).toBe("/cliente");
    }
  });
});

describe("normalizeEmail y normalizeCode", () => {
  it("limpia el correo", () => {
    expect(normalizeEmail("  Ana@Correo.MX ")).toBe("ana@correo.mx");
    expect(normalizeEmail("ana@correo")).toBeNull();
  });

  it("acepta códigos de 6 a 8 dígitos", () => {
    expect(normalizeCode("123 456")).toBe("123456");
    expect(normalizeCode("12345678")).toBe("12345678");
    expect(normalizeCode("12345")).toBeNull();
    expect(normalizeCode("123456789")).toBeNull();
  });
});

describe("firstName", () => {
  it("usa el nombre de Google o el de la cotización", () => {
    expect(firstName({ user_metadata: { full_name: "Guillermo Rodríguez" } })).toBe("Guillermo");
    expect(firstName({ user_metadata: { name: "Ana" } })).toBe("Ana");
    expect(firstName({ email: "ana@correo.mx", user_metadata: {} })).toBeNull();
    expect(firstName(null)).toBeNull();
  });
});
