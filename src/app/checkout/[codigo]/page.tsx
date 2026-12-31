import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, FileX, PackageX } from "lucide-react";

import { Isotipo } from "@/components/brand/Isotipo";
import { SkuThumb } from "@/components/catalog/SkuThumb";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { Notice, primaryClass } from "@/components/quote/Notice";
import { site } from "@/config/site";
import { money } from "@/lib/catalog";
import { containerWord, longDate } from "@/lib/checkout";
import { loadCheckout } from "@/lib/checkout-data";
import { formatSpan } from "@/lib/hours";
import { skuImages } from "@/lib/sku-images";

export const metadata: Metadata = {
  title: "Pagar mi pedido | VALMARTI · Soluciones Químicas",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ codigo: string }> };

/** Checkout de una cotización (spec 019): entrega, datos para transferir y comprobante. */
export default function CheckoutPage({ params }: PageProps) {
  return (
    <main className="system-type min-h-[70dvh] bg-mist/45">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 lg:py-14">
        <Suspense
          fallback={
            <p className="flex items-center gap-3 text-sm text-muted-foreground">
              <Isotipo className="size-7 animate-pulse text-accent" />
              Cargando tu pedido…
            </p>
          }
        >
          <CheckoutView params={params} />
        </Suspense>
      </div>
    </main>
  );
}

const pickupHours = site.branch.hours
  .filter((row) => row.spans.length > 0)
  .map((row) => `${row.days}: ${row.spans.map(formatSpan).join(" y ")}`);

async function CheckoutView({ params }: PageProps) {
  const { codigo } = await params;

  const view = await loadCheckout(codigo).catch(() => null);
  if (!view) {
    return (
      <Notice icon={<FileX className="size-7" />} title="No pudimos abrir tu pedido" whatsapp>
        Intenta de nuevo en un momento.
      </Notice>
    );
  }

  if (view.state === "NOT_FOUND") {
    return (
      <Notice icon={<FileX className="size-7" />} title="No encontramos esta cotización" whatsapp>
        Revisa que el enlace esté completo.
      </Notice>
    );
  }

  if (view.state === "PAID") {
    return (
      <Notice
        icon={<BadgeCheck className="size-8 text-accent-ink" />}
        title="Tu pago está confirmado"
        action={
          view.orderFolio ? (
            <Link href={`/cliente/pedidos/${encodeURIComponent(view.orderFolio)}`} className={primaryClass}>
              Ver mi pedido
            </Link>
          ) : undefined
        }
      >
        {view.orderFolio ? `Tu pedido es el ${view.orderFolio}. ` : ""}
        Entra a tu cuenta con el correo que usaste para seguir su preparación y su envío.
      </Notice>
    );
  }

  if (!("quote" in view)) {
    return (
      <Notice icon={<PackageX className="size-7" />} title={`La cotización ${view.folio} ya no se puede pagar`} whatsapp>
        {view.state === "CANCELLED"
          ? "Esta cotización se canceló. Escríbenos si necesitas una nueva."
          : "Esta cotización ya tiene un pedido o no está disponible. Escríbenos y lo revisamos."}
      </Notice>
    );
  }

  const { quote } = view;
  const images = await skuImages(quote.items.map((item) => item.sku));
  return (
    <>
      <header>
        <p className="font-display text-xs font-semibold uppercase tracking-widest text-accent-ink">Pagar mi pedido</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-primary">Cotización {quote.folio}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {quote.contactName ? `${quote.contactName} · ` : ""}
          {view.state === "EXPIRED" ? "Venció" : "Válida hasta"} el {longDate(quote.validUntil)}.{" "}
          <Link href={`/cotizaciones/${codigo}`} className="font-semibold text-primary hover:underline">
            Ver PDF
          </Link>
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <CheckoutFlow
          code={codigo}
          data={view}
          pickup={{ address: site.address, hours: pickupHours, mapsUrl: site.branch.mapsUrl }}
        />

        <aside className="rounded-2xl border border-border bg-background p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-sm font-semibold text-primary">Tu pedido</h2>
          <ul className="mt-4 divide-y divide-border">
            {quote.items.map((item, index) => (
              <li key={index} className="flex items-center gap-3 py-3 text-sm">
                <SkuThumb src={images[item.sku]} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground">{item.product}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.presentation} · {item.quantity} × {money(item.unitPrice)}
                  </p>
                  {item.containerExchange && (
                    <p className="text-xs text-muted-foreground">
                      {item.containersReturned > 0
                        ? `Traes ${containerWord(item.containerName, item.containersReturned)} a cambio`
                        : "Incluye envase"}
                    </p>
                  )}
                </div>
                <p className="shrink-0 font-semibold text-primary">{money(item.lineSubtotal)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1.5 border-t border-border pt-4 text-sm">
            <Row label="Subtotal" value={money(quote.subtotal)} />
            {/* El envase a cambio se descuenta del subtotal, antes de IVA; el IVA ya es sobre lo que se lleva. */}
            {view.checkout && view.checkout.containerCredit > 0 && (
              <Row label="Envases a cambio" value={`−${money(view.checkout.containerCredit)}`} />
            )}
            <Row label="IVA" value={money(quote.tax - (view.checkout?.containerCreditTax ?? 0))} />
            {view.checkout && view.checkout.deliveryFee > 0 && (
              <Row
                label="Reparto con IVA"
                value={money(view.checkout.deliveryFee + view.checkout.deliveryTax)}
              />
            )}
            <div className="flex justify-between pt-2 font-display text-base font-semibold text-primary">
              <dt>Total a transferir</dt>
              <dd>{money(view.checkout?.amountDue ?? quote.total)}</dd>
            </div>
          </dl>
          {view.checkout?.fulfillment === "FREIGHT_COLLECT" && (
            <p className="mt-3 rounded-lg bg-mist px-3 py-2 text-xs text-muted-foreground">
              El flete no va en este total: lo pagas a la fletera al recibir.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <dt>{label}</dt>
      <dd className="text-foreground">{value}</dd>
    </div>
  );
}
