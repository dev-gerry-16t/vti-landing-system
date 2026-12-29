import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { Suspense } from "react";

import { actionClass, PanelSkeleton, SectionTitle } from "@/components/client/ClientChrome";
import { QuoteList as QuoteTable } from "@/components/client/QuoteList";
import { catalogHref } from "@/lib/catalog";
import { loadQuotes } from "@/lib/client-data";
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

  return <QuoteTable quotes={quotes} />;
}

export default function ClientQuotesPage() {
  return (
    <>
      <SectionTitle title="Mis cotizaciones" description="Paga tus cotizaciones vigentes, sigue las pagadas y vuelve a cotizar en un clic, con precios de hoy.">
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
