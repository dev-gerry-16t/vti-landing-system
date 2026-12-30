import { describe, expect, it } from "vitest";

import { isRevalidateAuthorized } from "@/lib/revalidate";

const secret = "s".repeat(40);

describe("aviso de cambio al catálogo", () => {
  it("pasa con el secreto correcto", () => {
    expect(isRevalidateAuthorized(`Bearer ${secret}`, secret)).toBe(true);
  });

  it("no pasa con otro secreto, sin encabezado o sin Bearer", () => {
    expect(isRevalidateAuthorized(`Bearer ${"x".repeat(40)}`, secret)).toBe(false);
    expect(isRevalidateAuthorized(null, secret)).toBe(false);
    expect(isRevalidateAuthorized(secret, secret)).toBe(false);
  });

  it("nadie pasa si el secreto no está o es corto", () => {
    expect(isRevalidateAuthorized("Bearer ", undefined)).toBe(false);
    expect(isRevalidateAuthorized("Bearer corto", "corto")).toBe(false);
  });
});
