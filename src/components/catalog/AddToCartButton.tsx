"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { trackItems } from "@/lib/analytics";
import { cartQuantity, type CartItem } from "@/lib/cart";
import { cart } from "@/lib/cart-store";
import { presentation, skuHref, type Product, type Variant } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const FEEDBACK_MS = 2000;

/** Agrega un SKU al carrito sin salir del catálogo (spec 007). La ficha tiene su propio botón. */
export function AddToCartButton({
  product,
  variant,
  quantity = 1,
  label = "Agregar al carrito",
  className,
}: {
  product: Product;
  variant: Variant;
  quantity?: number;
  label?: string;
  className?: string;
}) {
  const [added, setAdded] = useState<number | null>(null);

  useEffect(() => {
    if (added === null) return;
    const timer = setTimeout(() => setAdded(null), FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [added]);

  const add = () => {
    const pieces = cartQuantity(quantity);
    const item: CartItem = {
      sku: variant.sku,
      quantity: pieces,
      nombre: product.nombre,
      presentacion: presentation(variant),
      categoria: product.categoria,
      precio: variant.precio,
      imagen: variant.imagen ?? product.imagen ?? "",
      href: skuHref(product, variant),
      addedAt: new Date().toISOString(),
    };
    cart.add(item);
    trackItems("add_to_cart", [item]);
    setAdded(pieces);
  };

  return (
    <>
      <button
        type="button"
        onClick={add}
        aria-label={`Agregar ${product.nombre} al carrito`}
        className={cn(
          "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full font-display font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
          added === null ? "bg-soft-orange text-primary hover:bg-accent" : "bg-primary text-primary-foreground",
          className,
        )}
      >
        {added === null ? (
          <ShoppingCart className="size-4 shrink-0" aria-hidden="true" />
        ) : (
          <Check className="size-4 shrink-0" aria-hidden="true" />
        )}
        {added === null ? label : "Agregado"}
      </button>
      <span aria-live="polite" className="sr-only">
        {added === null
          ? ""
          : `Agregaste ${added} ${added === 1 ? "pieza" : "piezas"} de ${product.nombre} al carrito.`}
      </span>
    </>
  );
}
