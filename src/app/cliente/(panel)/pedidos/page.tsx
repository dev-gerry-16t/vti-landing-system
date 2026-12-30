import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { Suspense } from "react";

import { actionClass, outlineClass, PanelSkeleton, SectionTitle } from "@/components/client/ClientChrome";
import { OrderStatusBadge } from "@/components/client/OrderStatusBadge";
import { catalogHref, money } from "@/lib/catalog";
import { loadOrders } from "@/lib/client-data";
import { shipmentStatusName } from "@/lib/client-orders";
import { shortDate } from "@/lib/client-panel";
import { cn } from "@/lib/utils";

async function OrderList() {
  const orders = await loadOrders();

  if (orders === null) {
    return (
      <p role="alert" className="rounded-xl border border-border bg-background p-6 text-sm text-muted-foreground">
        No pudimos cargar tus pedidos. Recarga la página en un momento.
      </p>
    );
  }

  if (orders.length === 0) {
    return (
      <section className="flex flex-col items-center rounded-xl border border-border bg-background px-6 py-14 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-mist text-primary">
          <Package className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-lg font-semibold text-primary">Aún no tienes pedidos</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Cuando pagues una cotización y confirmemos tu pago, tu pedido aparece aquí con su envío.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/cliente/cotizaciones" className={actionClass}>
            Ver mis cotizaciones
          </Link>
          <Link href={catalogHref()} className={outlineClass}>
            Ir al catálogo
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border p-5">
        <h2 className="font-display text-sm font-semibold text-primary">Historial</h2>
        <span className="text-xs text-muted-foreground">
          {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
        </span>
      </div>
      <div className="hidden grid-cols-[1.1fr_1fr_0.9fr_0.8fr_auto] gap-3 bg-mist/60 px-6 py-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground lg:grid">
        <span>Folio / fecha</span>
        <span>Entrega</span>
        <span>Estado</span>
        <span>Total</span>
        <span className="w-[100px]" />
      </div>
      {orders.map((order) => (
        <article
          key={order.folio}
          aria-label={order.folio}
          className="grid items-center gap-3 border-b border-border p-5 last:border-0 lg:grid-cols-[1.1fr_1fr_0.9fr_0.8fr_auto] lg:px-6"
        >
          <div>
            <p className="text-sm font-semibold text-primary">{order.folio}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {shortDate(order.createdAt)} · cotización {order.quoteFolio}
            </p>
          </div>
          <div className="text-xs text-foreground">
            <p>{order.fulfillmentName}</p>
            {order.shipmentStatus && shipmentStatusName[order.shipmentStatus] && (
              <p className="mt-0.5 text-muted-foreground">{shipmentStatusName[order.shipmentStatus]}</p>
            )}
          </div>
          <OrderStatusBadge status={order.status} name={order.statusName} />
          <p className="text-sm font-semibold text-primary">{money(order.total)}</p>
          <div className="lg:w-[100px] lg:text-right">
            <Link href={`/cliente/pedidos/${encodeURIComponent(order.folio)}`} className={cn(outlineClass)}>
              Ver <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}

export default function ClientOrdersPage() {
  return (
    <>
      <SectionTitle title="Mis pedidos" description="Sigue cada pedido, desde la confirmación de tu pago hasta la entrega." />
      <Suspense fallback={<PanelSkeleton />}>
        <OrderList />
      </Suspense>
      <p className="mt-4 text-xs text-muted-foreground">
        Aquí aparecen los pedidos pagados desde la página con el correo de esta cuenta. Si hiciste un pedido por WhatsApp y
        no lo ves, escríbenos.
      </p>
    </>
  );
}
