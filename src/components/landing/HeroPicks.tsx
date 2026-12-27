import { heroPicks } from "@/data/content";
import { getCatalogProducts } from "@/lib/catalog-data";
import { buildHeroPicks } from "@/lib/hero-picks";

import { HeroSphere } from "./HeroSphere";
import { HeroShowcase } from "./HeroShowcase";

const MIN_PICKS = 3;

/** Esfera del hero que cada ciclo se convierte en lista de precios (spec 016). Sin catálogo queda la esfera sola. */
export async function HeroPicks() {
  const catalog = await getCatalogProducts();
  const picks = catalog.status === "ok" ? buildHeroPicks(catalog.products, heroPicks) : [];
  if (picks.length < MIN_PICKS) return <HeroSphere />;
  return <HeroShowcase picks={picks} />;
}
