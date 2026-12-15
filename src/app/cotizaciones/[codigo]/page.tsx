import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Download, FileClock, FileText, FileX, UserRound } from "lucide-react";

import { Isotipo } from "@/components/brand/Isotipo";
import { WhatsAppIcon } from "@/components/landing/primitives";
import { AutoRefresh } from "@/components/quote/AutoRefresh";
import { buildWhatsAppUrl, site } from "@/config/site";
import { loadPublicQuote } from "@/lib/public-quote";

export const metadata: Metadata = {
  title: "Su cotización | VALMARTI · Soluciones Químicas",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ codigo: string }> };

const primaryClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 font-display text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Cotización pública (spec 005). Reemplaza a /c/{código} del backoffice. */
export default function CotizacionPage({ params }: PageProps) {
  return (
    <main className="min-h-[70dvh] bg-mist/45">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-10 sm:px-8 lg:py-14">
        <Suspense
          fallback={
            <p className="flex items-center gap-3 text-sm text-muted-foreground">
              <Isotipo className="size-7 animate-pulse text-accent" />
              Cargando su cotización…
            </p>
          }
        >
          <QuoteView params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function QuoteView({ params }: PageProps) {
  const { codigo } = await params;

  let quote;
  try {
    quote = await loadPublicQuote(codigo);
  } catch {
    return (
      <Notice icon={<FileX className="size-7" />} title="No pudimos abrir su cotización" whatsapp>
        Intente de nuevo en un momento.
      </Notice>
    );
  }

  if (!quote) {
    return (
      <Notice icon={<FileX className="size-7" />} title="No encontramos esta cotización" whatsapp>
        Revise que el enlace esté completo.
      </Notice>
    );
  }

  if (quote.estado === "VENCIDA") {
    return (
      <Notice icon={<FileClock className="size-7" />} title={`La cotización ${quote.folio} venció`} whatsapp>
        Estuvo vigente hasta el {quote.validUntil}. Escríbanos o vuelva a cotizar desde el catálogo con los precios de hoy.
      </Notice>
    );
  }

  if (quote.estado === "CANCELADA") {
    return (
      <Notice icon={<FileX className="size-7" />} title={`La cotización ${quote.folio} ya no está disponible`} whatsapp>
        Escríbanos si necesita una nueva.
      </Notice>
    );
  }

  if (quote.pdf === "PREPARANDO") {
    return (
      <Notice icon={<FileClock className="size-7" />} title="Estamos preparando su cotización…">
        Folio {quote.folio}. Esta página se actualiza sola en unos segundos.
        <AutoRefresh />
      </Notice>
    );
  }

  if (quote.pdf === "PENDIENTE") {
    return (
      <>
        <Notice icon={<FileClock className="size-7" />} title={`Su cotización ${quote.folio} está guardada`} whatsapp>
          En un momento se la enviamos. Es válida hasta el {quote.validUntil}.
        </Notice>
        <AccountBox />
      </>
    );
  }

  const pdfUrl = `/cotizaciones/${codigo}/pdf`;
  return (
    <>
      <section className="flex flex-col gap-5 rounded-2xl border border-border bg-background p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-widest text-accent-ink">Cotización</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-primary">{quote.folio}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Válida hasta el {quote.validUntil}. Precios con IVA. No aparta producto: el pedido se confirma con un asesor.
          </p>
        </div>
        <a href={`${pdfUrl}?descargar=1`} className={primaryClass}>
          <Download className="size-4" aria-hidden="true" />
          Descargar PDF
        </a>
      </section>

      <iframe
        src={pdfUrl}
        title={`Cotización ${quote.folio}`}
        className="hidden h-[80vh] w-full rounded-2xl border border-border bg-white sm:block"
      />
      <a
        href={pdfUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-white px-6 py-3 font-display text-sm font-semibold text-primary sm:hidden"
      >
        <FileText className="size-4" aria-hidden="true" />
        Ver PDF
      </a>

      <div className="grid gap-5 md:grid-cols-2">
        <AccountBox />
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background p-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-primary">¿Listo para pedir o tiene dudas?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Escríbanos con su folio y un asesor confirma existencia, envío y pago.
            </p>
          </div>
          <WhatsAppButton folio={quote.folio} />
        </section>
      </div>
    </>
  );
}

/** Invita a entrar a la cuenta: sustituye al recuadro de la plantilla v2 del correo. */
function AccountBox() {
  return (
    <section className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/20 bg-background p-6">
      <div>
        <h2 className="font-display text-lg font-semibold text-primary">Sus cotizaciones, en su cuenta</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Entre con su correo o con Google, sin contraseña, para ver todas sus cotizaciones y volver a cotizar en un clic.
        </p>
      </div>
      <Link
        href="/cliente"
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-white px-6 font-display text-sm font-semibold text-primary transition-colors hover:bg-mist"
      >
        <UserRound className="size-4" aria-hidden="true" />
        Entrar a mi cuenta
      </Link>
    </section>
  );
}

function WhatsAppButton({ folio }: { folio?: string }) {
  const message = folio ? `Hola ${site.name}, tengo una duda sobre mi cotización ${folio}.` : undefined;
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

function Notice({
  icon,
  title,
  children,
  whatsapp = false,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  whatsapp?: boolean;
}) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-background px-6 py-12 text-center">
      <span className="text-primary">{icon}</span>
      <h1 className="font-display text-2xl font-bold text-primary">{title}</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{children}</p>
      {whatsapp && <WhatsAppButton />}
    </section>
  );
}
