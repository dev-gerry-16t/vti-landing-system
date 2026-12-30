import Link from "next/link";
import { MessageCircle, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { buildWhatsAppUrl } from "@/config/site";
import { estadoLabel, type QuoteEstado } from "@/lib/client-panel";
import { cn } from "@/lib/utils";

/** Piezas comunes del panel del cliente (spec 004), adaptadas de `vti-disenobase-design`. */

export const actionClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 font-display text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50";
export const outlineClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-input bg-background px-4 text-sm font-semibold text-primary transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50";

export function SectionTitle({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 font-display text-[10px] font-semibold tracking-[0.2em] text-accent-ink">MI VALMARTI</p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function EstadoBadge({ estado }: { estado: QuoteEstado }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold",
        estado === "VIGENTE" && "bg-primary/10 text-primary",
        estado === "VENCIDA" && "bg-mist text-muted-foreground",
        estado === "CANCELADA" && "bg-soft-orange text-accent-ink",
        estado === "PAGADA" && "bg-primary text-white",
      )}
    >
      {estadoLabel[estado]}
    </span>
  );
}

/** Sección que todavía no tiene datos: lo dice claro y ofrece WhatsApp para hoy. */
export function ComingSoon({ title, description, icon: Icon }: { title: string; description: string; icon: LucideIcon }) {
  return (
    <>
      <SectionTitle title={title} description={description} />
      <section className="flex flex-col items-center rounded-xl border border-border bg-background px-6 py-14 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-mist text-primary">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <span className="mt-5 rounded-full bg-soft-orange px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-accent-ink">
          Próximamente
        </span>
        <h2 className="mt-3 font-display text-lg font-semibold text-primary">Estamos preparando esta sección</h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Muy pronto la verás aquí. Mientras tanto, un asesor te ayuda por WhatsApp con tus pedidos, pagos y facturas.
        </p>
        <a
          href={buildWhatsAppUrl(`Hola, quiero información sobre ${title.toLowerCase()}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(actionClass, "mt-6")}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          Escribir por WhatsApp
        </a>
        <Link href="/cliente" className="mt-4 text-xs font-semibold text-primary hover:underline">
          Volver al resumen
        </Link>
      </section>
    </>
  );
}

export function PanelSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-5">
      <div className="h-16 w-64 animate-pulse rounded-lg bg-background" />
      <div className="h-40 animate-pulse rounded-xl bg-background" />
      <div className="h-56 animate-pulse rounded-xl bg-background" />
    </div>
  );
}
