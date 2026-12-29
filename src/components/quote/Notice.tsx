import type { ReactNode } from "react";

import { WhatsAppIcon } from "@/components/landing/primitives";
import { buildWhatsAppUrl, site } from "@/config/site";

/** Avisos de la cotización pública (spec 005) y del checkout (spec 019). */

export const primaryClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 font-display text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50";

export function WhatsAppButton({ message }: { message?: string }) {
  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-display text-sm font-semibold text-white transition-opacity hover:opacity-90"
    >
      <WhatsAppIcon className="size-5" />
      Escribir por WhatsApp · {site.whatsappDisplay}
    </a>
  );
}

export function Notice({
  icon,
  title,
  children,
  whatsapp = false,
  action,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  whatsapp?: boolean;
  action?: ReactNode;
}) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-background px-6 py-12 text-center">
      <span className="text-primary">{icon}</span>
      <h1 className="font-display text-2xl font-bold text-primary">{title}</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{children}</p>
      {action}
      {whatsapp && <WhatsAppButton />}
    </section>
  );
}
