import { describe, expect, it } from "vitest";
import { categories } from "@/data/categories";
import { catalogCategories } from "@/data/catalog";

describe("Categorías de la landing", () => {
  it("cada tarjeta lleva a una categoría que existe en el catálogo", () => {
    const slugs = catalogCategories.map((c) => c.slug);
    for (const category of categories) {
      expect(slugs, category.id).toContain(category.catalogSlug);
    }
  });
});
