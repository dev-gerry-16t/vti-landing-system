"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, Check, Minus, Plus, ShoppingCart, Truck } from "lucide-react";
import { WhatsAppIcon } from "@/components/landing/primitives";
import { ctaVariants } from "@/components/landing/cta-variants";
import { quoteUrl } from "@/config/site";
import { catalogCopy } from "@/data/catalog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { trackItems } from "@/lib/analytics";
import { cartQuantity, type CartItem } from "@/lib/cart";
import { cart } from "@/lib/cart-store";
import { money, presentation, quantityValue, skuHref, type Product, type Variant } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { ProductVisual } from "./ProductVisual";

const GUIDE = [
  { id: "que-es", title: "Qué es", field: "que_es" },
  { id: "para-que-sirve", title: "Para qué sirve", field: "para_que_sirve" },
  { id: "como-se-usa", title: "Cómo se usa", field: "como_se_usa" },
  { id: "como-se-vende", title: "Cómo se vende", field: "como_se_vende" },
] as const;

export function ProductDetail({
  product,
  variants,
  selectedSku,
  onSelect,
}: {
  product: Product;
  variants: Variant[];
  selectedSku: string;
  onSelect: (variant: Variant) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState<{ sku: string; quantity: number } | null>(null);
  const variant = variants.find((v) => v.sku === selectedSku) ?? variants[0];
  // Una vista por SKU: al abrir la ficha y al cambiar de presentación (spec 012).
  const viewedSku = variant?.sku;
  useEffect(() => {
    const shown = variants.find((v) => v.sku === viewedSku);
    if (!shown) return;
    trackItems("view_item", [
      {
        sku: shown.sku,
        nombre: product.nombre,
        categoria: product.categoria,
        presentacion: presentation(shown),
        precio: shown.precio,
        quantity: 1,
      },
    ]);
    // Solo cuenta el cambio de SKU, no cada nuevo arreglo de presentaciones.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewedSku]);
  if (!variant) return null;
  const guides = GUIDE.flatMap((item) => {
    const text = product[item.field]?.trim();
    return text ? [{ ...item, text }] : [];
  });
  return (
    <section
      id="producto"
      aria-labelledby="producto-nombre"
      className="scroll-mt-28 rounded-3xl border border-border bg-card p-5 sm:p-8"
    >
      <div className="grid gap-6 sm:grid-cols-[0.8fr_1fr] sm:gap-10 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-56 sm:max-w-none">
          <ProductVisual product={product} imagen={variant.imagen} />
          {!variant.imagen && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Ilustración de categoría, no fotografía del producto.
            </p>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-accent-ink">{product.categoria}</p>
          <h1 id="producto-nombre" className="mt-2 text-2xl font-semibold leading-tight text-primary sm:text-3xl">
            {product.nombre}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {product.clave ? `Clave ${product.clave} · ` : ""}
            {product.tipo}
          </p>
          <p className="mt-5 font-display text-3xl font-semibold text-accent-ink">
            {money(variant.precio)} <span className="text-sm">MXN</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {variant.precio_antes_de_iva
              ? "Precio antes de IVA"
              : "Tratamiento de IVA por confirmar con un asesor"}
          </p>
          <fieldset className="mt-6">
            <legend className="mb-2 font-display text-xs font-semibold text-primary">Presentación</legend>
            <div className="grid gap-2 lg:grid-cols-2">
              {variants.map((v) => (
                <button
                  key={v.sku}
                  type="button"
                  aria-pressed={v.sku === variant.sku}
                  onClick={() => onSelect(v)}
                  className={cn(
                    "flex min-h-12 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-xs",
                    v.sku === variant.sku ? "border-primary bg-mist text-primary" : "border-input text-foreground",
                  )}
                >
                  <span>
                    {presentation(v)}
                    {v.mayoreo && <span className="ml-2 text-accent-ink">Mayoreo</span>}
                  </span>
                  <span className="shrink-0 font-semibold">{money(v.precio)}</span>
                </button>
              ))}
            </div>
          </fieldset>
          {variant.precio_por_unidad !== null && (
            <p className="mt-2 text-xs text-muted-foreground">
              {money(variant.precio_por_unidad)} por {variant.unidad === "Lt" ? "litro" : "kilo"}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-primary">Cantidad</span>
              <div className="flex items-center rounded-full border border-input">
                <button
                  type="button"
                  aria-label="Reducir cantidad"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => quantityValue(q - 1))}
                  className="flex size-11 items-center justify-center text-primary disabled:opacity-30"
                >
                  <Minus className="size-4" />
                </button>
                <input
                  type="number"
                  aria-label="Cantidad de presentaciones"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(e) => setQuantity(quantityValue(Number(e.target.value)))}
                  className="w-12 bg-transparent text-center text-sm outline-ring"
                />
                <button
                  type="button"
                  aria-label="Aumentar cantidad"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex size-11 items-center justify-center text-primary"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-primary">
              Importe de referencia: <strong>{money(variant.precio * quantity)} MXN</strong>
            </p>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => {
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
                setAdded({ sku: variant.sku, quantity: pieces });
              }}
              className={ctaVariants({ className: "w-full cursor-pointer px-3 sm:w-auto sm:px-8" })}
            >
              <ShoppingCart className="size-5" aria-hidden="true" />
              Agregar al carrito
            </button>
            <a
              href={quoteUrl(
                `${product.nombre}${product.clave ? ` (clave ${product.clave})` : ""}, ${quantity} presentación(es) de ${presentation(variant)}, SKU ${variant.sku}`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-primary/30 px-5 font-display text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <WhatsAppIcon className="size-5" />
              Cotizar por WhatsApp
            </a>
          </div>
          <div aria-live="polite">
            {added?.sku === variant.sku && (
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-mist px-4 py-3 text-sm text-primary">
                <Check className="size-4 shrink-0 text-accent-ink" aria-hidden="true" />
                Agregaste {added.quantity} {added.quantity === 1 ? "pieza" : "piezas"} al carrito.
                <Link href="/carrito" className="font-semibold underline underline-offset-4">
                  Ver carrito
                </Link>
              </p>
            )}
          </div>
          <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
            {product.linea === "Materia prima" &&
              product.tipo === "Líquido" &&
              !variant.mayoreo &&
              variant.unidad === "Lt" && <li>Pedido mínimo de materia prima líquida al menudeo: 20 L.</li>}
            <li className="flex gap-2">
              <Truck className="size-4 shrink-0 text-primary" />
              Envíos a todo México
            </li>
          </ul>
        </div>
      </div>
      {guides.length > 0 && (
        <Accordion type="single" collapsible className="mt-6 border-t border-border">
          {guides.map((item) => (
            <AccordionItem key={item.id} value={item.id} className="border-border">
              <AccordionTrigger className="min-h-12 py-3 font-display text-sm font-semibold text-primary hover:no-underline">
                {item.title}
              </AccordionTrigger>
              <AccordionContent className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                {item.text}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">{catalogCopy.quoteNote}</p>
        <a
          href="#lista"
          className="flex min-h-11 items-center gap-2 rounded-full border border-input px-4 font-display text-xs font-semibold text-primary"
        >
          Ver resultados
          <ArrowDown className="size-4" />
        </a>
      </div>
    </section>
  );
}
