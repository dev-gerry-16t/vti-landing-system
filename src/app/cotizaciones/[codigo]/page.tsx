import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Download, FileClock, FileText, FileX, UserRound, Wallet } from "lucide-react";

import { Isotipo } from "@/components/brand/Isotipo";
import { AutoRefresh } from "@/components/quote/AutoRefresh";
import { OrderDetail } from "@/components/client/OrderDetail";
import { RequoteButton } from "@/components/client/RequoteButton";
import { Notice, primaryClass, WhatsAppButton } from "@/components/quote/Notice";
import { site } from "@/config/site";
import { loadCheckout } from "@/lib/checkout-data";
import { loadOrder, loadQuotes } from "@/lib/client-data";
import { loadPublicQuote } from "@/lib/public-quote";

export const metadata: Metadata = {
  title: "Su cotización | VALMARTI · Soluciones Químicas",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ codigo: string }> };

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

  // Pagada (spec 022): ya no se paga ni se baja el PDF; se muestra el pedido a quien tenga la sesión.
  const checkout = await loadCheckout(codigo).catch(() => null);
  if (checkout?.state === "PAID") {
    return <PaidQuote code={codigo} folio={quote.folio} orderFolio={checkout.orderFolio} />;
  }

  if (quote.estado === "VENCIDA") {
    return (
      <Notice
        icon={<FileClock className="size-7" />}
        title={`La cotización ${quote.folio} venció`}
        whatsapp
        action={
          <Link href={`/checkout/${codigo}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Ya transferí antes de esa fecha: subir mi comprobante
          </Link>
        }
      >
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
            Válida hasta el {quote.validUntil}. Precios con IVA. Pague por transferencia y suba su comprobante: el pedido se confirma al revisarlo.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:items-end">
          <Link href={`/checkout/${codigo}`} className={primaryClass}>
            <Wallet className="size-4" aria-hidden="true" />
            Pagar mi pedido
          </Link>
          <a
            href={`${pdfUrl}?descargar=1`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-white px-6 font-display text-sm font-semibold text-primary transition-colors hover:bg-mist"
          >
            <Download className="size-4" aria-hidden="true" />
            Descargar PDF
          </a>
        </div>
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
              Escríbanos con su folio y un asesor le ayuda con existencia, envío y pago.
            </p>
          </div>
          <WhatsAppButton message={`Hola ${site.name}, tengo una duda sobre mi cotización ${quote.folio}.`} />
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

/**
 * Cotización pagada (spec 022). El pedido solo se muestra con la sesión de la cuenta que lo puede ver
 * (`my_order`, spec 044); el PDF ya no se ofrece porque puede limpiarse después.
 */
async function PaidQuote({ code, folio, orderFolio }: { code: string; folio: string; orderFolio: string }) {
  const [order, quotes] = await Promise.all([
    orderFolio ? loadOrder(orderFolio) : Promise.resolve(null),
    loadQuotes(),
  ]);
  const own = quotes?.find((q) => q.publicCode === code);
  const signIn = `/cliente/entrar?next=${encodeURIComponent(`/cotizaciones/${code}`)}`;

  return (
    <>
      <section className="flex flex-col gap-5 rounded-2xl border border-border bg-background p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-widest text-accent-ink">Cotización pagada</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-primary">{folio}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {orderFolio ? `Su pago está confirmado: es el pedido ${orderFolio}.` : "Su pago está confirmado."}
          </p>
        </div>
        {own && <RequoteButton quoteId={own.id} folio={folio} />}
      </section>

      {order ? (
        <OrderDetail order={order} heading="h2" />
      ) : (
        <section className="flex flex-col items-start gap-4 rounded-2xl border border-primary/20 bg-background p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-primary">Vea su pedido en su cuenta</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Entre con el correo que usó al pagar para ver la entrega, el envío y la guía.
            </p>
          </div>
          <Link
            href={signIn}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-white px-6 font-display text-sm font-semibold text-primary transition-colors hover:bg-mist"
          >
            <UserRound className="size-4" aria-hidden="true" />
            Entrar a mi cuenta
          </Link>
        </section>
      )}
    </>
  );
}
