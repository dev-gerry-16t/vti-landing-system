import type { Metadata } from "next";
import { Suspense } from "react";

import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { CatalogStatus } from "@/components/catalog/CatalogStatus";
import { Isotipo } from "@/components/brand/Isotipo";
import { getCatalogProducts } from "@/lib/catalog-data";
import { shareMetadata } from "@/lib/share";

const title = "Catálogo | VALMARTI · Soluciones Químicas";
const description =
  "Explora esencias, colorantes y materia prima. Busca por nombre o clave y cotiza por WhatsApp.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ title, description, url: "/catalogo" }),
};

function CatalogFallback() {
  return (
    <div role="status" className="flex min-h-96 items-center justify-center gap-3 text-sm text-muted-foreground">
      <Isotipo className="size-8 animate-pulse text-accent" />
      Cargando catálogo…
    </div>
  );
}

async function CatalogIndex() {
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

  return <CatalogBrowser products={catalog.products} category="" />;
}

export default function CatalogIndexPage() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogIndex />
    </Suspense>
  );
}
