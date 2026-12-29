import Link from "next/link";
import { ArrowLeft, PackageX } from "lucide-react";
import { Suspense, type ReactNode } from "react";

import { actionClass, PanelSkeleton } from "@/components/client/ClientChrome";
import { LabelButton, ReceivedButton } from "@/components/client/OrderActions";
import { OrderStatusBadge } from "@/components/client/OrderStatusBadge";
import { money } from "@/lib/catalog";
import { addressLine, freightServiceName, longDate, longDateTime } from "@/lib/checkout";
import { loadOrder } from "@/lib/client-data";
import { shipmentStatusName } from "@/lib/client-orders";
import { cn } from "@/lib/utils";

type PageProps = { params: Promise<{ folio: string }> };

/** Detalle de un pedido de la cuenta (spec 020). */
export default function ClientOrderPage({ params }: PageProps) {
  return (
    <>
      <Link href="/cliente/pedidos" className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Mis pedidos
      </Link>
      <Suspense fallback={<PanelSkeleton />}>
        <OrderView params={params} />
      </Suspense>
    </>
  );
}

const card = "rounded-xl border border-border bg-background p-6";

async function OrderView({ params }: PageProps) {
  const { folio: rawFolio } = await params;
  const folio = decodeURIComponent(rawFolio);
  const order = await loadOrder(folio);

  if (order === undefined) {
    return (
      <p role="alert" className="rounded-xl border border-border bg-background p-6 text-sm text-muted-foreground">
        No pudimos cargar tu pedido. Recarga la página en un momento.
      </p>
    );
  }

  if (order === null) {
    return (
      <section className="flex flex-col items-center rounded-xl border border-border bg-background px-6 py-14 text-center">
        <PackageX className="size-8 text-primary" aria-hidden="true" />
        <h1 className="mt-4 font-display text-lg font-semibold text-primary">No encontramos ese pedido</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Revisa que entraste con el correo que usaste al pagar. Si el pedido es tuyo y no aparece, escríbenos.
        </p>
        <Link href="/cliente/pedidos" className={cn(actionClass, "mt-6")}>
          Ver mis pedidos
        </Link>
      </section>
    );
  }

  const isFreight = order.fulfillment === "FREIGHT_COLLECT";

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 font-display text-[10px] font-semibold tracking-[0.2em] text-accent-ink">PEDIDO</p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl">{order.folio}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <OrderStatusBadge status={order.status} name={order.statusName} />
            {longDate(order.createdAt)} · cotización {order.quoteFolio}
          </p>
        </div>
        {order.canConfirmReceived && <ReceivedButton folio={order.folio} />}
      </header>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <section className={card}>
            <h2 className="font-display text-sm font-semibold text-primary">Entrega</h2>
            <div className="mt-3 space-y-1 text-sm">
              <p className="font-semibold text-foreground">
                {order.fulfillmentName}
                {order.freightService && ` · ${freightServiceName[order.freightService]}`}
              </p>
              {order.fulfillment === "PICKUP" ? (
                <>
                  {order.pickupName && <p className="text-muted-foreground">Recoge: {order.pickupName}</p>}
                  {order.pickupAddress && <p className="text-muted-foreground">{order.pickupAddress}</p>}
                </>
              ) : (
                order.address && (
                  <>
                    <p className="text-muted-foreground">
                      Recibe: {order.address.recipientName} · {order.address.recipientPhone}
                    </p>
                    <p className="text-muted-foreground">{addressLine(order.address)}</p>
                    {order.address.references && (
                      <p className="text-muted-foreground">Referencias: {order.address.references}</p>
                    )}
                  </>
                )
              )}
            </div>

            {order.shipments.length > 0 && (
              <ul className="mt-5 space-y-3">
                {order.shipments.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-border p-4 text-sm">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-primary">
                        {s.carrierName || "Envío"} · {shipmentStatusName[s.status] ?? s.statusName}
                      </p>
                      {s.trackingNumber && <p className="text-muted-foreground">Guía: {s.trackingNumber}</p>}
                      {s.packagesCount !== null && (
                        <p className="text-muted-foreground">
                          {s.packagesCount} {s.packagesCount === 1 ? "bulto" : "bultos"}
                        </p>
                      )}
                      {isFreight && s.freightCost !== null && (
                        <p className="text-muted-foreground">
                          Flete: {money(s.freightCost)}
                          {s.freightPaidBy === "CUSTOMER" ? " · lo pagas a la fletera al recibir" : " · lo paga VALMARTI"}
                        </p>
                      )}
                    </div>
                    {s.hasLabel && <LabelButton shipmentId={s.id} />}
                  </li>
                ))}
              </ul>
            )}
            {isFreight && order.shipments.length === 0 && (
              <p className="mt-4 text-xs text-muted-foreground">
                Cuando entreguemos tu pedido a la fletera verás aquí el número de guía. El flete lo pagas a la fletera al recibir.
              </p>
            )}
          </section>

          <section className={card}>
            <h2 className="font-display text-sm font-semibold text-primary">Productos</h2>
            <ul className="mt-3 divide-y divide-border">
              {order.items.map((item, index) => (
                <li key={index} className="flex justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-foreground">{item.product}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.presentation} · {item.quantity} × {money(item.unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-primary">{money(item.lineTotal)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-border pt-4 text-sm">
              <Row label="Subtotal">{money(order.subtotal)}</Row>
              {order.shippingCost > 0 && <Row label="Reparto">{money(order.shippingCost)}</Row>}
              <Row label="IVA">{money(order.tax)}</Row>
              <div className="flex justify-between pt-2 font-display text-base font-semibold text-primary">
                <dt>Total</dt>
                <dd>{money(order.total)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="space-y-5">
          {order.payment && (
            <section className={card}>
              <h2 className="font-display text-sm font-semibold text-primary">Pago</h2>
              <dl className="mt-3 space-y-1.5 text-sm">
                <Row label="Monto">{money(order.payment.amount)}</Row>
                <Row label="Medio">{order.payment.method}</Row>
                <Row label="Fecha">{longDate(order.payment.paidAt)}</Row>
              </dl>
            </section>
          )}

          <section className={card}>
            <h2 className="font-display text-sm font-semibold text-primary">Historial</h2>
            <ol className="mt-3 space-y-3 border-l border-border pl-4">
              {order.history.map((h, index) => (
                <li key={index} className="relative text-sm">
                  <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-primary" aria-hidden="true" />
                  <p className="font-semibold text-foreground">{h.statusName}</p>
                  <p className="text-xs text-muted-foreground">{longDateTime(h.changedAt)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-muted-foreground">
      <dt>{label}</dt>
      <dd className="text-right text-foreground">{children}</dd>
    </div>
  );
}
