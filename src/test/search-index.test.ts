import { describe, expect, it } from "vitest";

import { searchEntries, type SearchEntry } from "@/lib/search-index";

const entry = (nombre: string, extra: Partial<SearchEntry> = {}): SearchEntry => ({
  sku: nombre,
  nombre,
  categoria: "Materia prima",
  clave: "",
  presentacion: "Litro · 1 Lt",
  precio: 100,
  imagen: "",
  href: `/catalogo/x/${encodeURIComponent(nombre)}`,
  ...extra,
});

describe("searchEntries", () => {
  const entries = [
    entry("Aceite de silicón AK350"),
    entry("Ácido fórmico al 85%"),
    entry("Glicerina", { clave: "AC-9" }),
    entry("Esencia de vainilla"),
    entry("Tetracetato"),
  ];

  it("ignora acentos y mayúsculas", () => {
    expect(searchEntries(entries, "ACIDO").map((e) => e.nombre)).toEqual(["Ácido fórmico al 85%"]);
  });

  it("pone primero los nombres que empiezan con el texto", () => {
    const names = searchEntries(entries, "ac").map((e) => e.nombre);
    expect(names.slice(0, 2)).toEqual(["Aceite de silicón AK350", "Ácido fórmico al 85%"]);
    expect(names).toContain("Tetracetato");
    expect(names).toContain("Glicerina");
  });

  it("encuentra por palabra interna y respeta el límite", () => {
    expect(searchEntries(entries, "vain").map((e) => e.nombre)).toEqual(["Esencia de vainilla"]);
    expect(searchEntries(entries, "a", 2)).toHaveLength(2);
    expect(searchEntries(entries, "  ")).toEqual([]);
  });
});
