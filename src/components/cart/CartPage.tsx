"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, FileText, FlaskConical, Minus, Plus, ShieldCheck, ShoppingCart, Trash2, Truck } from "lucide-react";

import { Isotipo } from "@/components/brand/Isotipo";
import { SkuImage } from "@/components/catalog/SkuImage";
import { buildWhatsAppUrl } from "@/config/site";
import { cartMessage, MAX_QUANTITY, subtotal, type CartCheck, type CartItem } from "@/lib/cart";
import { cart, useCart } from "@/lib/cart-store";
import { catalogHref, money } from "@/lib/catalog";
import { daysText, useQuoteValidityDays } from "@/lib/quote-validity";
import { cn } from "@/lib/utils";

import { CartAccount } from "./CartAccount";
import { QuoteRequestDialog } from "./QuoteRequestDialog";

const actionClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 font-display text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40";
type Notice = { kind: "price"; nombre: string; before: number; after: number } | { kind: "gone"; nombre: string };

function Thumb({ item }: { item: CartItem }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white">
      {item.imagen && !broken ? (
        <SkuImage
          key={item.imagen}
          src={item.imagen}
          size="chica"
          className="size-full object-contain"
          onBroken={() => setBroken(true)}
        />
      ) : (
        <FlaskConical className="size-6 text-primary/50" strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}

/** Revisa con el catálogo publicado el precio y la disponibilidad de cada SKU, una vez por cada lista de SKU. */
function useCartCheck(items: CartItem[] | null) {
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [notices, setNotices] = useState<Notice[]>([]);
  const [checked, setChecked] = useState<string | null>(null);
  const key = items ? items.map((i) => i.sku).sort().join("|") : null;

  useEffect(() => {
    if (!key || !items || key === checked) return;
    let cancelled = false;
    fetch("/api/carrito", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skus: items.map((i) => i.sku) }),
    })
      .then((res) => (res.ok ? (res.json() as Promise<{ items: Record<string, CartCheck | null> }>) : null))
      .then((data) => {
        if (cancelled || !data) return;
        const nextGone = new Set<string>();
        const nextNotices: Notice[] = [];
        let changed = false;
        const updated = items.map((item) => {
          const fresh = data.items[item.sku];
          if (fresh === null) {
            nextGone.add(item.sku);
            nextNotices.push({ kind: "gone", nombre: item.nombre });
            return item;
          }
          if (!fresh) return item;
          if (fresh.precio !== item.precio) {
            nextNotices.push({ kind: "price", nombre: fresh.nombre, before: item.precio, after: fresh.precio });
          }
          const next = { ...item, ...fresh };
          if (JSON.stringify(next) !== JSON.stringify(item)) changed = true;
          return next;
        });
        setGone(nextGone);
        setNotices(nextNotices);
        setChecked(key);
        if (changed) cart.replace(updated);
      })
      .catch(() => {
        // Sin red: se queda la foto guardada. La cotización revisa el precio en la base.
      });
    return () => {
      cancelled = true;
    };
  }, [key, items, checked]);

  return { gone, notices };
}

export function CartPage() {
  const items = useCart();
  const validityDays = useQuoteValidityDays();
  const { gone, notices } = useCartCheck(items);
  const [quoteOpen, setQuoteOpen] = useState(false);

  if (items === null) {
    return (
      <main className="flex min-h-[60dvh] items-center justify-center gap-3 bg-mist/45 text-sm text-muted-foreground">
        <Isotipo className="size-8 animate-pulse text-accent" />
        Cargando tu carrito…
      </main>
    );
  }

  const available = items.filter((item) => !gone.has(item.sku));
  const total = subtotal(available);
  const quoteHref = buildWhatsAppUrl(cartMessage(available));

  return (
    <main className="min-h-[85dvh] bg-mist/45">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8 lg:px-12">
        <nav aria-label="Ruta" className="mb-7 flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-primary">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-primary">Carrito</span>
        </nav>

        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-widest text-accent-ink">
              Tu siguiente fórmula
            </p>
            <h1 className="mt-2 text-[28px] leading-tight font-bold tracking-tight text-primary md:text-[36px]">
              Mi carrito
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">Revisa tus insumos y solicita tu cotización.</p>
          </div>
          <Link href={catalogHref()} className="flex items-center gap-2 text-sm font-semibold text-primary">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Seguir explorando
          </Link>
        </div>

        <ol className="mb-7 flex flex-wrap items-center gap-x-7 gap-y-3 rounded-xl border border-border bg-background px-5 py-4 text-xs">
          {["Revisar carrito", "Solicitar cotización", "Recibir tu PDF"].map((step, i) => (
            <li key={step} className={cn("flex items-center gap-2", i === 0 ? "font-semibold text-primary" : "text-muted-foreground")}>
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full",
                  i === 0 ? "bg-primary text-primary-foreground" : "border border-input",
                )}
              >
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        {notices.length > 0 && (
          <div role="status" className="mb-7 space-y-2 rounded-xl border border-accent/40 bg-soft-orange px-5 py-4 text-sm text-primary">
            {notices.map((notice) => (
              <p key={`${notice.kind}-${notice.nombre}`} className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-accent-ink" aria-hidden="true" />
                {notice.kind === "price"
                  ? `El precio de ${notice.nombre} cambió de ${money(notice.before)} a ${money(notice.after)}.`
                  : `${notice.nombre} ya no está disponible y no entra en la cotización.`}
              </p>
            ))}
          </div>
        )}

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section aria-labelledby="carrito-productos" className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
            <div className="flex items-center justify-between gap-3 border-b border-border p-5">
              <h2 id="carrito-productos" className="font-display text-sm font-semibold text-primary">
                Productos <span className="ml-1 text-muted-foreground">({items.length})</span>
              </h2>
              {items.length > 0 && (
                <button type="button" onClick={() => cart.clear()} className="text-xs font-semibold text-muted-foreground hover:text-primary">
                  Vaciar carrito
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-16 text-center">
                <ShoppingCart className="mb-4 size-10 text-primary/40" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-primary">Tu carrito está vacío</h3>
                <p className="mt-2 text-sm text-muted-foreground">Agrega presentaciones desde el catálogo.</p>
                <Link href={catalogHref()} className={cn(actionClass, "mt-6")}>
                  Ir al catálogo
                </Link>
              </div>
            ) : (
              items.map((item) => {
                const unavailable = gone.has(item.sku);
                return (
                  <article key={item.sku} aria-label={item.nombre} className={cn("border-b border-border p-5 last:border-0 sm:p-6", unavailable && "bg-mist/60")}>
                    <div className="flex items-start gap-4">
                      <Thumb item={item} />
                      <div className="min-w-0 flex-1">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-accent-ink">{item.categoria}</p>
                        <h3 className="font-display text-sm font-semibold leading-relaxed text-primary">
                          {item.href ? (
                            <Link href={item.href} className="hover:underline">
                              {item.nombre}
                            </Link>
                          ) : (
                            item.nombre
                          )}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">{item.presentacion}</p>
                        <p className="mt-2 text-[10px] text-muted-foreground">SKU {item.sku}</p>
                        {unavailable && <p className="mt-2 text-xs font-semibold text-accent-ink">Ya no disponible</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => cart.remove(item.sku)}
                        aria-label={`Quitar ${item.nombre}`}
                        className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-mist hover:text-primary"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    {!unavailable && (
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 sm:ml-20">
                        <div>
                          <p className="mb-1.5 text-[10px] text-muted-foreground">Cantidad de presentaciones</p>
                          <div className="inline-flex items-center rounded-full border border-input">
                            <button
                              type="button"
                              onClick={() => cart.setQuantity(item.sku, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              aria-label={`Reducir cantidad de ${item.nombre}`}
                              className="flex size-10 items-center justify-center text-primary disabled:opacity-30"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={MAX_QUANTITY}
                              step={1}
                              aria-label={`Cantidad de ${item.nombre}`}
                              value={item.quantity}
                              onChange={(event) => cart.setQuantity(item.sku, Number(event.target.value))}
                              className="h-10 w-12 bg-transparent text-center text-sm text-primary outline-ring"
                            />
                            <button
                              type="button"
                              onClick={() => cart.setQuantity(item.sku, item.quantity + 1)}
                              disabled={item.quantity >= MAX_QUANTITY}
                              aria-label={`Aumentar cantidad de ${item.nombre}`}
                              className="flex size-10 items-center justify-center text-primary disabled:opacity-30"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-muted-foreground">{money(item.precio)} por presentación</p>
                          <p className="mt-1 font-display text-base font-semibold text-primary">
                            {money(subtotal([item]))} <span className="text-[10px]">MXN</span>
                          </p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>

          <aside className="min-w-0 lg:sticky lg:top-32">
            <CartAccount />
            <section aria-labelledby="carrito-resumen" className="rounded-2xl border border-primary/20 bg-background p-6">
              <h2 id="carrito-resumen" className="font-display text-lg font-semibold text-primary">
                Resumen del carrito
              </h2>
              <p className="mt-2 text-xs text-muted-foreground">
                {available.length} {available.length === 1 ? "producto" : "productos"} · precios antes de IVA
              </p>
              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Productos</dt>
                  <dd className="font-semibold text-primary">{money(total)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">IVA</dt>
                  <dd className="text-xs text-primary">Por confirmar</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Envío</dt>
                  <dd className="text-xs text-primary">Por cotizar</dd>
                </div>
                <div className="border-t border-border pt-5">
                  <dt className="text-xs text-muted-foreground">Importe de referencia</dt>
                  <dd className="mt-2 font-display text-2xl font-semibold text-primary">
                    {money(total)} <span className="text-xs">MXN</span>
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                No es el total final. Disponibilidad, IVA y envío se confirman en tu cotización.
              </p>
              <button
                type="button"
                onClick={() => setQuoteOpen(true)}
                disabled={available.length === 0}
                className={cn(actionClass, "mt-6 w-full")}
              >
                <FileText className="size-4" aria-hidden="true" />
                Solicitar cotización
              </button>
              <p className="mt-3 text-center text-[11px] text-muted-foreground">
                Recibes el PDF en tu correo al momento.{" "}
                {available.length > 0 && (
                  <a href={quoteHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                    O cotiza por WhatsApp
                  </a>
                )}
              </p>
            </section>
            <div className="mt-5 space-y-3 px-3 text-xs text-muted-foreground">
              <p className="flex items-center gap-3">
                <Truck className="size-4 text-primary" aria-hidden="true" />
                Envíos a todo México
              </p>
              <p className="flex items-center gap-3">
                <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                Precios antes de IVA.{validityDays ? ` La cotización vive ${daysText(validityDays)}.` : ""}
              </p>
            </div>
          </aside>
        </div>
      </div>
      <QuoteRequestDialog open={quoteOpen} onOpenChange={setQuoteOpen} items={available} whatsappHref={quoteHref} />
    </main>
  );
}
