"use client";

import { Clock, FileClock, FileWarning } from "lucide-react";
import { useState, type ReactNode } from "react";

import { ContainerReturns } from "@/components/checkout/ContainerReturns";
import { DeliveryStep, type PickupInfo } from "@/components/checkout/DeliveryStep";
import { FreightBox, PaymentStep } from "@/components/checkout/PaymentStep";
import { WhatsAppButton } from "@/components/quote/Notice";
import { site } from "@/config/site";
import { longDate, longDateTime, type CheckoutData } from "@/lib/checkout";

/**
 * Checkout en el navegador (spec 019). Lo que se muestra sale de `checkout_view`, leído en el servidor;
 * tras cada acción, `router.refresh()` vuelve a leerlo.
 */
export function CheckoutFlow({ code, data, pickup }: { code: string; data: CheckoutData; pickup: PickupInfo }) {
  const [editing, setEditing] = useState(!data.checkout);
  const inReview = data.state === "IN_REVIEW";

  return (
    <div className="space-y-5">
      <StateBanner data={data} />
      <DeliveryStep
        code={code}
        data={data}
        pickup={pickup}
        editing={editing && !inReview}
        locked={inReview}
        onEdit={() => setEditing(true)}
        onSaved={() => setEditing(false)}
      />
      {data.checkout && !editing && (
        <ContainerReturns
          // Al cambiar lo guardado (por ejemplo, la base quitó los envases al cambiar la entrega) se reinicia.
          key={`${data.checkout.fulfillment}:${data.quote.items.map((i) => i.containersReturned).join(",")}`}
          code={code}
          data={data}
          locked={inReview}
        />
      )}
      {inReview && data.checkout?.fulfillment === "FREIGHT_COLLECT" && <FreightBox code={code} data={data} />}
      {!inReview && data.checkout && !editing && <PaymentStep code={code} data={data} />}
      {!inReview && (!data.checkout || editing) && (
        <p className="rounded-2xl border border-dashed border-border px-6 py-5 text-sm text-muted-foreground">
          2 · Transfiere y sube tu comprobante: se abre al elegir la entrega.
        </p>
      )}
    </div>
  );
}

function StateBanner({ data }: { data: CheckoutData }) {
  const folio = data.quote.folio;
  if (data.state === "IN_REVIEW") {
    return (
      <Banner icon={<Clock className="size-5" />} title="Recibimos tu comprobante" tone="primary">
        {data.lastAttempt?.submittedAt && `Lo enviaste el ${longDateTime(data.lastAttempt.submittedAt)}. `}
        Lo revisamos en horario de atención; en esta página ves cuando quede confirmado.
      </Banner>
    );
  }
  if (data.state === "REJECTED") {
    return (
      <Banner icon={<FileWarning className="size-5" />} title="No pudimos confirmar tu pago" tone="warning">
        {data.lastAttempt?.rejectionReason ? `${data.lastAttempt.rejectionReason}. ` : ""}
        Revisa los datos y sube otro comprobante. Si tienes dudas, escríbenos.
        <span className="mt-3 block">
          <WhatsAppButton message={`Hola ${site.name}, tengo una duda sobre el pago de mi cotización ${folio}.`} />
        </span>
      </Banner>
    );
  }
  if (data.state === "EXPIRED") {
    return (
      <Banner icon={<FileClock className="size-5" />} title={`La cotización venció el ${longDate(data.quote.validUntil)}`} tone="warning">
        Si ya transferiste antes de esa fecha, sube tu comprobante con la fecha de tu transferencia. Si no, escríbenos o
        vuelve a cotizar con los precios de hoy.
        <span className="mt-3 block">
          <WhatsAppButton message={`Hola ${site.name}, mi cotización ${folio} venció.`} />
        </span>
      </Banner>
    );
  }
  return null;
}

function Banner({
  icon,
  title,
  tone,
  children,
}: {
  icon: ReactNode;
  title: string;
  tone: "primary" | "warning";
  children: ReactNode;
}) {
  return (
    <section
      role="status"
      className={
        tone === "primary"
          ? "flex gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-5 text-sm text-foreground"
          : "flex gap-3 rounded-2xl border border-accent/30 bg-soft-orange p-5 text-sm text-accent-ink"
      }
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div>
        <h2 className="font-display text-base font-semibold">{title}</h2>
        <p className="mt-1 leading-relaxed">{children}</p>
      </div>
    </section>
  );
}
