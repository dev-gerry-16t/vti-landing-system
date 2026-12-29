import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import { Suspense } from "react";

import { CartSummaryCard } from "@/components/client/CartSummaryCard";
import { actionClass, EstadoBadge, outlineClass, PanelSkeleton, SectionTitle } from "@/components/client/ClientChrome";
import { RequoteButton } from "@/components/client/RequoteButton";
import { comingSoon } from "@/data/client";
import { catalogHref, money } from "@/lib/catalog";
import { loadAccount, loadQuotes } from "@/lib/client-data";
import { shortDate } from "@/lib/client-panel";
import { cn } from "@/lib/utils";

async function Overview() {
  const [account, quotes] = await Promise.all([loadAccount(), loadQuotes()]);
  const name = account?.customer.name.split(/\s+/)[0];
  const list = quotes ?? [];
  const vigentes = list.filter((quote) => quote.estado === "VIGENTE").length;
  const last = list[0];

  return (
    <>
      <SectionTitle
        title={name ? `Hola, ${name}` : "Hola, bienvenido a tu espacio"}
        description="Tus cotizaciones y tus datos, en un solo lugar."
      />

      <div className="relative mb-7 overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
        <span
          className="absolute -right-12 -top-16 size-64 rounded-full border-[35px] border-primary-foreground/5"
          aria-hidden="true"
        />
        <div className="relative max-w-lg">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-foreground/70">
            Tu siguiente proyecto empieza aquí
          </p>
          <h2 className="font-display text-xl font-semibold sm:text-2xl">Dale continuidad a tu producción.</h2>
          <p className="mt-3 text-sm leading-relaxed text-primary-foreground/75">
            Vuelve a cotizar tus productos de siempre o arma una cotización nueva desde el catálogo.
          </p>
          <Link href={catalogHref()} className={cn(actionClass, "mt-5")}>
            Explorar catálogo <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Link
          href="/cliente/cotizaciones"
          className="rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40 sm:p-5"
        >
          <span className="mb-4 flex size-9 items-center justify-center rounded-lg bg-mist text-primary">
            <FileText className="size-4" aria-hidden="true" />
          </span>
          <p className="font-display text-3xl font-semibold text-primary">{vigentes}</p>
          <p className="mt-1 text-sm font-semibold text-primary">{vigentes === 1 ? "Cotización vigente" : "Cotizaciones vigentes"}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {list.length} en total
          </p>
        </Link>
        {(Object.entries(comingSoon) as [keyof typeof comingSoon, (typeof comingSoon)[keyof typeof comingSoon]][]).map(
          ([slug, { title, icon: Icon }]) => (
            <Link
              key={slug}
              href={`/cliente/${slug}`}
              className="rounded-xl border border-dashed border-border bg-background/60 p-4 transition-colors hover:border-primary/40 sm:p-5"
            >
              <span className="mb-4 flex size-9 items-center justify-center rounded-lg bg-mist text-primary/60">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <p className="font-display text-lg font-semibold text-primary/70">{title}</p>
              <p className="mt-2 text-xs text-muted-foreground">Próximamente</p>
            </Link>
          ),
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-border bg-background p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-primary">Tu última cotización</h2>
            {list.length > 0 && (
              <Link href="/cliente/cotizaciones" className="text-xs font-semibold text-accent-ink">
                Ver todas <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
          {quotes === null ? (
            <p className="text-sm text-muted-foreground">No pudimos cargar tus cotizaciones. Recarga la página en un momento.</p>
          ) : last ? (
            <div className="rounded-lg border border-border p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-base font-semibold text-primary">{last.folio}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {shortDate(last.createdAt)} · {last.itemCount} {last.itemCount === 1 ? "producto" : "productos"}
                  </p>
                </div>
                <EstadoBadge estado={last.estado} />
              </div>
              <div className="mt-4 flex justify-between border-t border-border pt-4 text-sm text-primary">
                <span>Total con IVA</span>
                <strong>{money(last.total)} MXN</strong>
              </div>
              {last.estado === "VIGENTE" && (
                <p className="mt-1 text-[11px] text-muted-foreground">Válida hasta el {shortDate(last.validUntil)}.</p>
              )}
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/cotizaciones/${last.publicCode}`} className={actionClass}>
                  Ver cotización <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                {last.estado === "VIGENTE" && (
                  <Link href={`/checkout/${last.publicCode}`} className={outlineClass}>
                    Pagar
                  </Link>
                )}
                {last.estado === "PAGADA" && last.orderFolio && (
                  <Link href={`/cliente/pedidos/${encodeURIComponent(last.orderFolio)}`} className={outlineClass}>
                    Ver pedido
                  </Link>
                )}
                <RequoteButton quoteId={last.id} folio={last.folio} />
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-6 text-center">
              <p className="text-sm text-muted-foreground">Aún no tienes cotizaciones con esta cuenta.</p>
              <Link href={catalogHref()} className={cn(outlineClass, "mt-4")}>
                Hacer mi primera cotización
              </Link>
            </div>
          )}
        </section>
        <CartSummaryCard />
      </div>
    </>
  );
}

export default function ClientOverviewPage() {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Overview />
    </Suspense>
  );
}
