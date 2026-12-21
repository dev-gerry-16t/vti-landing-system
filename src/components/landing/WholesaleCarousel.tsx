"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/catalog/ProductCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { catalogHref, eligibleVariants, searchSchema, type Product } from "@/lib/catalog";

const search = searchSchema.parse({ sale: "wholesale" });
const wholesaleHref = catalogHref(undefined, { sale: "wholesale" });

export function WholesaleCarousel({ products }: { products: Product[] }) {
  return (
    <Carousel opts={{ align: "start", dragFree: true }} aria-label="Presentaciones de mayoreo" className="mt-12">
      <div className="flex items-end justify-between gap-4">
        <h3 className="text-xl font-bold tracking-tight text-primary md:text-2xl">Presentaciones de mayoreo</h3>
        <div className="flex shrink-0 gap-2">
          <CarouselPrevious
            aria-label="Presentaciones anteriores"
            className="static size-11 translate-y-0 rounded-full border-input bg-background text-primary"
          />
          <CarouselNext
            aria-label="Más presentaciones"
            className="static size-11 translate-y-0 rounded-full border-input bg-background text-primary"
          />
        </div>
      </div>
      <CarouselContent className="-ml-4 pt-6 pb-2">
        {products.map((product) => (
          <CarouselItem
            key={product.id}
            className="flex basis-[62%] pl-4 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
          >
            <ProductCard
              product={product}
              variants={eligibleVariants(product, search)}
              search={search}
              moreHref={wholesaleHref}
              className="w-full"
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <Link
        href={wholesaleHref}
        className="mt-6 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-primary underline underline-offset-4"
      >
        Ver todo el mayoreo en el catálogo
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </Carousel>
  );
}
