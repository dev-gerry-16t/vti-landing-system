"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { productListItem, trackSelectItem, type ProductList } from "@/lib/analytics";
import { money, presentation, skuHref, type CatalogSearch, type Product, type Variant } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "./AddToCartButton";
import { ProductVisual } from "./ProductVisual";

export function ProductCard({
  product,
  variants,
  search,
  active = false,
  list,
  index = 0,
}: {
  product: Product;
  variants: Variant[];
  search: CatalogSearch;
  active?: boolean;
  /** Lista de GA4 a la que pertenece la tarjeta (spec 017). Sin ella no se mide el clic. */
  list?: ProductList;
  index?: number;
}) {
  const cheapest = variants.reduce<Variant | undefined>(
    (best, v) => (!best || v.precio < best.precio ? v : best),
    undefined,
  );
  const shown = cheapest ?? product.variantes[0];
  const href = skuHref(product, shown, search);
  const onSelect = () => {
    if (list && shown) trackSelectItem(list, productListItem(product, shown), index);
  };
  return (
    <article
      aria-current={active ? "true" : undefined}
      className={cn(
        "group flex min-w-0 flex-col rounded-2xl border bg-card p-2.5 transition-transform duration-200 motion-safe:hover:-translate-y-1 sm:p-3",
        active ? "border-primary" : "border-border",
      )}
      aria-label={product.nombre}
    >
      <Link
        href={href}
        scroll={false}
        onClick={onSelect}
        aria-label={`Ver ${product.nombre}`}
        className="relative w-full rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ProductVisual product={product} />
        {product.variantes.some((v) => v.mayoreo) && (
          <span className="absolute left-2 top-2 rounded-full bg-background px-2 py-1 font-display text-[9px] font-semibold text-accent-ink sm:text-[10px]">
            Mayoreo disponible
          </span>
        )}
        <span className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-background text-primary">
          <ArrowUpRight className="size-4" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-4 sm:px-2">
        <p className="text-[10px] leading-relaxed text-muted-foreground sm:text-xs">{product.categoria}</p>
        <h2 className="mt-1 font-display text-sm font-semibold leading-snug text-primary sm:text-base">
          <Link href={href} scroll={false} onClick={onSelect} className="text-left hover:underline">
            {product.nombre}
          </Link>
        </h2>
        <p className="mt-1 min-h-4 text-[11px] text-muted-foreground">
          {product.clave ? `Clave ${product.clave}` : product.tipo}
        </p>
        <div className="mt-auto pt-4">
          <p className="truncate text-[11px] text-muted-foreground">
            {cheapest ? presentation(cheapest) : ""}
          </p>
          <p className="mt-1 font-display text-base font-semibold tracking-tight text-accent-ink sm:text-xl">
            {money(cheapest?.precio ?? product.precio_desde)}{" "}
            <span className="text-[9px] font-medium sm:text-[10px]">MXN</span>
          </p>
          <p className="mt-1 min-h-4 text-[10px] text-muted-foreground">
            {cheapest?.precio_antes_de_iva ? "Antes de IVA" : "IVA por confirmar"}
          </p>
          {cheapest && (
            <AddToCartButton
              product={product}
              variant={cheapest}
              className="mt-3 w-full px-3 text-[11px] sm:text-xs"
            />
          )}
        </div>
      </div>
    </article>
  );
}
