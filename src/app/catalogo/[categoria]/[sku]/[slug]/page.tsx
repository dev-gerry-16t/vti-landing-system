import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { CatalogStatus } from "@/components/catalog/CatalogStatus";
import { Isotipo } from "@/components/brand/Isotipo";
import { site } from "@/config/site";
import { findPublishedSku, money, presentation, skuDocumentTitle, skuHref } from "@/lib/catalog";
import { getCatalogProducts } from "@/lib/catalog-data";
import { ENVASE_CATEGORY_SLUGS } from "@/lib/catalog-map";
import { shareMetadata } from "@/lib/share";

type Props = {
  params: Promise<{ categoria: string; sku: string; slug: string }>;
};

function decodeParam(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

async function loadSku(params: Props["params"]) {
  const raw = await params;
  const categoria = decodeParam(raw.categoria);
  const sku = decodeParam(raw.sku);
  const slug = decodeParam(raw.slug);
  if (ENVASE_CATEGORY_SLUGS.includes(categoria as (typeof ENVASE_CATEGORY_SLUGS)[number])) {
    return { status: "missing" as const };
  }
  const catalog = await getCatalogProducts();
  if (catalog.status !== "ok") return { status: catalog.status === "error" ? ("error" as const) : ("offline" as const) };
  const product = findPublishedSku(catalog.products, sku);
  const variant = product?.variantes.find((item) => item.sku.toLowerCase() === sku.toLowerCase());
  if (!product || !variant || product.categoria_slug !== categoria) {
    return { status: "missing" as const };
  }
  const canonicalSlug = variant.slug?.trim() || product.slug;
  const canonical = skuHref(product, variant);
  if (slug !== canonicalSlug || sku !== variant.sku) {
    return { status: "redirect" as const, href: canonical };
  }
  return { status: "ok" as const, catalog, product, variant, canonical };
}

function CatalogFallback() {
  return (
    <div role="status" className="flex min-h-96 items-center justify-center gap-3 text-sm text-muted-foreground">
      <Isotipo className="size-8 animate-pulse text-accent" />
      Cargando catálogo…
    </div>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loaded = await loadSku(params);
  if (loaded.status !== "ok") {
    const title = "Catálogo | VALMARTI · Soluciones Químicas";
    return {
      title,
      ...shareMetadata({
        title,
        description: "Explora esencias, colorantes y materia prima. Busca por nombre o clave y cotiza por WhatsApp.",
      }),
    };
  }
  const label = presentation(loaded.variant);
  const title = skuDocumentTitle(loaded.product, loaded.variant);
  const description = `${loaded.product.nombre} de ${loaded.product.categoria}, ${label}, ${money(loaded.variant.precio)} MXN antes de IVA.`;
  const image = loaded.variant.imagen || loaded.product.imagen;
  return {
    title,
    description,
    alternates: { canonical: loaded.canonical },
    ...shareMetadata({
      title,
      description,
      url: loaded.canonical,
      image,
      alt: `${loaded.product.nombre}, ${label}`,
    }),
  };
}

async function CatalogSku({ params }: Props) {
  const loaded = await loadSku(params);
  if (loaded.status === "redirect") permanentRedirect(loaded.href);
  if (loaded.status === "missing") notFound();
  if (loaded.status !== "ok") {
    return (
      <CatalogStatus
        title={loaded.status === "error" ? "No se pudo cargar el catálogo." : "El catálogo no está conectado."}
        text={
          loaded.status === "error"
            ? "Inténtalo de nuevo en un momento, o pregúntanos por WhatsApp."
            : "Faltan los datos de conexión para mostrar las presentaciones publicadas."
        }
      />
    );
  }

  const url = `${site.websiteUrl}${loaded.canonical}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: loaded.product.nombre,
    sku: loaded.variant.sku,
    category: loaded.product.categoria,
    ...(loaded.variant.imagen ? { image: loaded.variant.imagen } : {}),
    url,
    offers: {
      "@type": "Offer",
      priceCurrency: "MXN",
      price: loaded.variant.precio,
      url,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <CatalogBrowser
        products={loaded.catalog.products}
        category={loaded.product.categoria_slug}
        openedSku={loaded.variant.sku}
      />
    </>
  );
}

export default function CatalogSkuPage({ params }: Props) {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogSku params={params} />
    </Suspense>
  );
}
