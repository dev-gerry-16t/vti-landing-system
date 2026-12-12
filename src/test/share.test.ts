import { describe, expect, it } from "vitest";

import { shareImage, shareLogoPath, shareMetadata } from "@/lib/share";

describe("Vista previa al compartir", () => {
  it("usa la foto del producto cuando existe", () => {
    expect(shareImage("https://example.com/sku-images/EH-0001-1LTS.png", "212")).toEqual({
      url: "https://example.com/sku-images/EH-0001-1LTS.png",
      alt: "212",
    });
  });

  it("usa el logo de VALMARTI cuando el producto no tiene foto", () => {
    expect(shareImage("")).toMatchObject({ url: shareLogoPath, type: "image/png" });
    expect(shareImage(undefined)).toMatchObject({ url: shareLogoPath });
    expect(shareMetadata({ title: "Catálogo", description: "Catálogo VALMARTI" }).openGraph).toMatchObject({
      images: [{ url: shareLogoPath }],
    });
  });
});
