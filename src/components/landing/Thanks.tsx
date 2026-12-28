"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";

import { ProductCard } from "@/components/catalog/ProductCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { buildWhatsAppUrl, quoteUrl } from "@/config/site";
import { productListItem } from "@/lib/analytics";
import { defaultCatalogSearch, eligibleVariants, type Product } from "@/lib/catalog";
import { CONTACT_FALLBACK_KEY, CONTACT_SENT_MESSAGE } from "@/lib/contact";
import { useListView } from "@/lib/use-list-view";

/**
 * Enlace a WhatsApp de «Gracias» (spec 018).
 * - `sent`: mensaje corto sin datos personales.
 * - `fallback`: el mensaje que se guardó en `sessionStorage` al fallar el envío; al usarlo se borra.
 *   Si no está, el mensaje genérico de cotizar.
 */
export function ThanksWhatsApp({
  mode,
  className,
  children,
}: {
  mode: "sent" | "fallback";
  className?: string;
  children: ReactNode;
}) {
  const href = mode === "sent" ? buildWhatsAppUrl(CONTACT_SENT_MESSAGE) : quoteUrl();

  // El mensaje se lee al hacer clic: el enlace ya es válido sin JavaScript y no hay estado que sincronizar.
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (mode !== "fallback") return;
    try {
      const saved = sessionStorage.getItem(CONTACT_FALLBACK_KEY);
      if (saved) {
        event.currentTarget.href = buildWhatsAppUrl(saved);
        sessionStorage.removeItem(CONTACT_FALLBACK_KEY);
      }
    } catch {
      // Sin sessionStorage queda el mensaje genérico.
    }
  };

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={className}>
      {children}
    </a>
  );
}

/** Carrusel «Productos que te pueden interesar», medido como la lista `gracias` (spec 017). */
export function ThanksCarousel({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const search = defaultCatalogSearch;
  useListView(
    ref,
    "gracias",
    products.flatMap((p) => {
      const v = eligibleVariants(p, search)[0] ?? p.variantes[0];
      return v ? [productListItem(p, v)] : [];
    }),
  );
  return (
    <Carousel opts={{ align: "start", dragFree: true }} aria-label="Productos que te pueden interesar">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-primary md:text-3xl">Productos que te pueden interesar</h2>
        <div className="flex shrink-0 gap-2">
          <CarouselPrevious
            aria-label="Productos anteriores"
            className="static size-11 translate-y-0 rounded-full border-input bg-background text-primary"
          />
          <CarouselNext
            aria-label="Más productos"
            className="static size-11 translate-y-0 rounded-full border-input bg-background text-primary"
          />
        </div>
      </div>
      <div ref={ref} aria-hidden="true" />
      <CarouselContent className="-ml-4 pt-6 pb-2">
        {products.map((product, i) => (
          <CarouselItem key={product.id} className="basis-[62%] pl-4 sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
            <ProductCard
              product={product}
              variants={eligibleVariants(product, search)}
              search={search}
              list="gracias"
              index={i}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
