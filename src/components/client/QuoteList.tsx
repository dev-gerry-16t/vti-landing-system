"use client";

import Link from "next/link";
import { ArrowUpRight, FileText, Package, Wallet } from "lucide-react";
import { useState } from "react";

import { actionClass, EstadoBadge, outlineClass } from "@/components/client/ClientChrome";
import { RequoteButton } from "@/components/client/RequoteButton";
import { money } from "@/lib/catalog";
import { shortDate, type ClientQuote, type QuoteEstado } from "@/lib/client-panel";
import { cn } from "@/lib/utils";

/** Filtros de Mis cotizaciones (spec 021). Canceladas solo aparece si hay alguna. */
const filters: { estado: QuoteEstado; label: string; empty: string }[] = [
  { estado: "VIGENTE", label: "Vigentes", empty: "No tienes cotizaciones vigentes. Cotiza de nuevo con los precios de hoy." },
  { estado: "PAGADA", label: "Pagadas", empty: "Aún no tienes cotizaciones pagadas." },
  { estado: "VENCIDA", label: "Vencidas", empty: "No tienes cotizaciones vencidas." },
  { estado: "CANCELADA", label: "Canceladas", empty: "No tienes cotizaciones canceladas." },
];

export function QuoteList({ quotes }: { quotes: ClientQuote[] }) {
  const [estado, setEstado] = useState<QuoteEstado>("VIGENTE");
  const count = (e: QuoteEstado) => quotes.filter((q) => q.estado === e).length;
  const shown = quotes.filter((q) => q.estado === estado);
  const current = filters.find((f) => f.estado === estado)!;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar cotizaciones">
          {filters
            .filter((f) => f.estado !== "CANCELADA" || count("CANCELADA") > 0)
            .map((f) => {
              const active = f.estado === estado;
              return (
                <button
                  key={f.estado}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setEstado(f.estado)}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors",
                    active ? "border-primary bg-primary text-white" : "border-input text-primary hover:bg-mist",
                  )}
                >
                  {f.label}
                  <span className={cn("rounded-full px-1.5 text-[10px]", active ? "bg-white/20" : "bg-mist")}>
                    {count(f.estado)}
                  </span>
                </button>
              );
            })}
        </div>
        <span className="text-xs text-muted-foreground">
          {quotes.length} {quotes.length === 1 ? "cotización" : "cotizaciones"} en total
        </span>
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <FileText className="size-6 text-primary" aria-hidden="true" />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">{current.empty}</p>
          {estado === "VIGENTE" && (
            <Link href="/carrito" className={cn(actionClass, "mt-5")}>
              Nueva cotización
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="hidden grid-cols-[1.2fr_0.7fr_0.9fr_0.9fr_auto] gap-3 bg-mist/60 px-6 py-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground lg:grid">
            <span>Folio / fecha</span>
            <span>Productos</span>
            <span>Estado</span>
            <span>Total con IVA</span>
            <span className="w-[400px]">Acciones</span>
          </div>
          {shown.map((quote) => (
            <QuoteRow key={quote.id} quote={quote} />
          ))}
        </>
      )}
    </section>
  );
}

function QuoteRow({ quote }: { quote: ClientQuote }) {
  const payable = quote.estado === "VIGENTE";
  return (
    <article
      aria-label={quote.folio}
      className="grid items-center gap-3 border-b border-border p-5 last:border-0 lg:grid-cols-[1.2fr_0.7fr_0.9fr_0.9fr_auto] lg:px-6"
    >
      <div>
        <p className="text-sm font-semibold text-primary">{quote.folio}</p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {shortDate(quote.createdAt)}
          {quote.estado === "VIGENTE" && ` · válida al ${shortDate(quote.validUntil)}`}
          {quote.estado === "PAGADA" && quote.orderFolio && ` · pedido ${quote.orderFolio}`}
        </p>
      </div>
      <p className="text-xs text-foreground">
        {quote.itemCount} {quote.itemCount === 1 ? "producto" : "productos"}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <EstadoBadge estado={quote.estado} />
        {quote.pago === "EN_REVISION" && (
          <span className="rounded-full bg-mist px-2.5 py-1 text-[10px] font-semibold text-primary">Pago en revisión</span>
        )}
        {quote.pago === "RECHAZADO" && (
          <span className="rounded-full bg-soft-orange px-2.5 py-1 text-[10px] font-semibold text-accent-ink">Pago rechazado</span>
        )}
      </div>
      <p className="text-sm font-semibold text-primary">{money(quote.total)}</p>
      <div className="flex flex-wrap items-start gap-2 lg:w-[400px] lg:justify-end">
        {quote.estado === "PAGADA" && quote.orderFolio && (
          <Link href={`/cliente/pedidos/${encodeURIComponent(quote.orderFolio)}`} className={actionClass}>
            <Package className="size-4" aria-hidden="true" />
            Ver pedido
          </Link>
        )}
        {payable && (
          <Link href={`/checkout/${quote.publicCode}`} className={actionClass}>
            <Wallet className="size-4" aria-hidden="true" />
            {quote.pago === "EN_REVISION" ? "Ver pago" : quote.pago === "RECHAZADO" ? "Revisar pago" : "Pagar"}
          </Link>
        )}
        <Link href={`/cotizaciones/${quote.publicCode}`} className={outlineClass}>
          Ver <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
        <RequoteButton quoteId={quote.id} folio={quote.folio} />
      </div>
    </article>
  );
}
