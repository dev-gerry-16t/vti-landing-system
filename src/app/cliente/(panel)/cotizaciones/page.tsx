import Link from "next/link";
import { ArrowUpRight, FileText, Plus } from "lucide-react";
import { Suspense } from "react";

import { actionClass, EstadoBadge, outlineClass, PanelSkeleton, SectionTitle } from "@/components/client/ClientChrome";
import { RequoteButton } from "@/components/client/RequoteButton";
import { catalogHref, money } from "@/lib/catalog";
import { loadQuotes } from "@/lib/client-data";
import { shortDate } from "@/lib/client-panel";
import { cn } from "@/lib/utils";

async function QuoteList() {
  const quotes = await loadQuotes();

  if (quotes === null) {
    return (
      <p role="alert" className="rounded-xl border border-border bg-background p-6 text-sm text-muted-foreground">
        No pudimos cargar tus cotizaciones. Recarga la página en un momento.
      </p>
    );
  }

  if (quotes.length === 0) {
    return (
      <section className="flex flex-col items-center rounded-xl border border-border bg-background px-6 py-14 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-mist text-primary">
          <FileText className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-lg font-semibold text-primary">Aún no tienes cotizaciones</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Agrega productos al carrito y solicita tu cotización: el PDF llega a tu correo al momento y queda guardado aquí.
        </p>
        <Link href={catalogHref()} className={cn(actionClass, "mt-6")}>
          Ir al catálogo
        </Link>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border p-5">
        <h2 className="font-display text-sm font-semibold text-primary">Historial</h2>
        <span className="text-xs text-muted-foreground">
          {quotes.length} {quotes.length === 1 ? "cotización" : "cotizaciones"}
        </span>
      </div>
      <div className="hidden grid-cols-[1.2fr_0.8fr_0.8fr_1fr_auto] gap-3 bg-mist/60 px-6 py-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground lg:grid">
        <span>Folio / fecha</span>
        <span>Productos</span>
        <span>Estado</span>
        <span>Total con IVA</span>
        <span className="w-[300px]">Acciones</span>
      </div>
      {quotes.map((quote) => (
        <article
          key={quote.id}
          aria-label={quote.folio}
          className="grid items-center gap-3 border-b border-border p-5 last:border-0 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr_auto] lg:px-6"
        >
          <div>
            <p className="text-sm font-semibold text-primary">{quote.folio}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {shortDate(quote.createdAt)}
              {quote.estado === "VIGENTE" && ` · válida al ${shortDate(quote.validUntil)}`}
            </p>
          </div>
          <p className="text-xs text-foreground">
            {quote.itemCount} {quote.itemCount === 1 ? "producto" : "productos"}
          </p>
          <EstadoBadge estado={quote.estado} />
          <p className="text-sm font-semibold text-primary">{money(quote.total)}</p>
          <div className="flex flex-wrap items-start gap-2 lg:w-[300px] lg:justify-end">
            <Link href={`/cotizaciones/${quote.publicCode}`} className={outlineClass}>
              Ver <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <RequoteButton quoteId={quote.id} folio={quote.folio} />
          </div>
        </article>
      ))}
    </section>
  );
}

export default function ClientQuotesPage() {
  return (
    <>
      <SectionTitle title="Mis cotizaciones" description="Consulta tus cotizaciones y vuelve a cotizar en un clic, con precios de hoy.">
        <Link href="/carrito" className={actionClass}>
          <Plus className="size-4" aria-hidden="true" />
          Nueva cotización
        </Link>
      </SectionTitle>
      <Suspense fallback={<PanelSkeleton />}>
        <QuoteList />
      </Suspense>
      <p className="mt-4 text-xs text-muted-foreground">
        Aquí aparecen las cotizaciones que pediste desde la página con esta cuenta. Las que hiciste por WhatsApp se verán
        aquí más adelante.
      </p>
    </>
  );
}
