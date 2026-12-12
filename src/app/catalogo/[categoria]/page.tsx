import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { CatalogStatus } from "@/components/catalog/CatalogStatus";
import { Isotipo } from "@/components/brand/Isotipo";
import { catalogCategories } from "@/data/catalog";
import { getCatalogProducts } from "@/lib/catalog-data";
import { ENVASE_CATEGORY_SLUGS } from "@/lib/catalog-map";
import { shareMetadata } from "@/lib/share";

type Props = {
  params: Promise<{ categoria: string }>;
};

export function generateStaticParams() {
  return catalogCategories.map((category) => ({ categoria: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria } = await params;
  const category = catalogCategories.find((item) => item.slug === categoria);
  const title = `${category?.name ?? "Catálogo"} | VALMARTI · Soluciones Químicas`;
  const description =
    category?.description ??
    "Explora esencias, colorantes y materia prima. Busca por nombre o clave y cotiza por WhatsApp.";
  return {
    title,
    description,
    ...shareMetadata({ title, description, url: `/catalogo/${categoria}` }),
  };
}

function CatalogFallback() {
  return (
    <div role="status" className="flex min-h-96 items-center justify-center gap-3 text-sm text-muted-foreground">
      <Isotipo className="size-8 animate-pulse text-accent" />
      Cargando catálogo…
    </div>
  );
}

async function CatalogCategory({ params }: Props) {
  const { categoria } = await params;
  if (ENVASE_CATEGORY_SLUGS.includes(categoria as (typeof ENVASE_CATEGORY_SLUGS)[number])) notFound();

  const catalog = await getCatalogProducts();
  if (catalog.status === "missing") {
    return (
      <CatalogStatus
        title="El catálogo no está conectado."
        text="Faltan los datos de conexión para mostrar las presentaciones publicadas."
      />
    );
  }
  if (catalog.status === "error") {
    return (
      <CatalogStatus
        title="No se pudo cargar el catálogo."
        text="Inténtalo de nuevo en un momento, o pregúntanos por WhatsApp."
      />
    );
  }

  const known = catalogCategories.some((item) => item.slug === categoria);
  const present = catalog.products.some((product) => product.categoria_slug === categoria);
  if (!known && !present) notFound();

  return <CatalogBrowser products={catalog.products} category={categoria} />;
}

export default function CatalogCategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogCategory params={params} />
    </Suspense>
  );
}
