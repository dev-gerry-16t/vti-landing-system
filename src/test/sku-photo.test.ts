import { describe, expect, it } from "vitest";

import { skuImageUrl } from "@/lib/catalog-map";
import { skuPhotoSources } from "@/lib/sku-photo";

const BASE = "https://example.supabase.co";

describe("skuPhotoSources", () => {
  const jpg = skuImageUrl(BASE, "CP-0263-1KG.jpg", "2026-12-27T10:00:00Z");

  it("pide la WebP grande y cae al JPEG", () => {
    expect(skuPhotoSources(jpg, "grande")).toEqual([
      `${BASE}/storage/v1/object/public/sku-images/CP-0263-1KG.webp?v=2026-12-27T10%3A00%3A00Z`,
      jpg,
    ]);
  });

  it("pide la miniatura de 200 px y cae al JPEG", () => {
    expect(skuPhotoSources(jpg, "chica")).toEqual([
      `${BASE}/storage/v1/object/public/sku-images/CP-0263-1KG_200.webp?v=2026-12-27T10%3A00%3A00Z`,
      jpg,
    ]);
  });

  it("funciona sin versión en la URL", () => {
    expect(skuPhotoSources(skuImageUrl(BASE, "MA-0283-25KG.jpg"), "chica")[0]).toBe(
      `${BASE}/storage/v1/object/public/sku-images/MA-0283-25KG_200.webp`,
    );
  });

  it("deja igual una foto vieja con otra extensión", () => {
    const png = skuImageUrl(BASE, "EH-0001-1LTS.png", "x");
    expect(skuPhotoSources(png, "chica")).toEqual([png]);
  });

  it("deja igual una imagen que no es del bucket de SKU", () => {
    expect(skuPhotoSources("/images/producto.jpg", "grande")).toEqual(["/images/producto.jpg"]);
  });

  it("sin foto no devuelve nada", () => {
    expect(skuPhotoSources("", "grande")).toEqual([]);
  });
});
