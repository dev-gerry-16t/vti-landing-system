"use client";

import Link from "next/link";
import { ArrowRight, ShoppingCart } from "lucide-react";

import { outlineClass } from "@/components/client/ClientChrome";
import { subtotal } from "@/lib/cart";
import { useCart } from "@/lib/cart-store";
import { catalogHref, money } from "@/lib/catalog";
import { cn } from "@/lib/utils";

/** Tarjeta del carrito en el Resumen: lo que hay en el navegador, o una invitación al catálogo. */
export function CartSummaryCard() {
  const items = useCart();
  const count = items?.length ?? 0;
  return (
    <section className="flex flex-col rounded-xl border border-border bg-background p-6">
      <ShoppingCart className="mb-4 size-7 text-accent-ink" aria-hidden="true" />
      {items === null ? (
        <div aria-hidden="true" className="h-24 animate-pulse rounded-lg bg-mist" />
      ) : count > 0 ? (
        <>
          <h2 className="font-display text-lg font-semibold text-primary">Tu carrito está listo para revisar</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {count} {count === 1 ? "producto" : "productos"} para tu próxima cotización.
          </p>
          <div className="mt-5 flex justify-between border-t border-border pt-4 text-sm text-primary">
            <span>Importe de referencia</span>
            <strong>{money(subtotal(items))}</strong>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">Antes de IVA. El envío se cotiza aparte.</p>
          <Link href="/carrito" className={cn(outlineClass, "mt-6")}>
            Revisar carrito <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </>
      ) : (
        <>
          <h2 className="font-display text-lg font-semibold text-primary">Tu carrito está vacío</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Agrega esencias, colorantes y materia prima, y recibe tu cotización en PDF al momento.
          </p>
          <Link href={catalogHref()} className={cn(outlineClass, "mt-6")}>
            Ir al catálogo <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </>
      )}
    </section>
  );
}
