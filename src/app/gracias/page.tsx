import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CheckCircle2, MessageCircleWarning } from "lucide-react";

import { ctaVariants } from "@/components/landing/cta-variants";
import { Container, WhatsAppIcon } from "@/components/landing/primitives";
import { ThanksCarousel, ThanksWhatsApp } from "@/components/landing/Thanks";
import { site } from "@/config/site";
import { heroPicks } from "@/data/content";
import { catalogHref } from "@/lib/catalog";
import { getCatalogProducts } from "@/lib/catalog-data";
import { interestCatalogSlugs } from "@/lib/contact";
import { formatSpan } from "@/lib/hours";
import { thanksProducts } from "@/lib/thanks";

export const metadata: Metadata = {
  title: "Gracias | VALMARTI · Soluciones Químicas",
  description: "Recibimos tu solicitud. Te escribiremos por WhatsApp.",
  robots: { index: false, follow: false },
};

/** «Lunes a viernes: 9:00 a.m. – 4:00 p.m. y 5:00 p.m. – 6:00 p.m.», sin los días cerrados. */
const hoursText = site.branch.hours
  .filter((row) => row.spans.length)
  .map((row) => `${row.days}: ${row.spans.map(formatSpan).join(" y ")}`);

type ThanksParams = Promise<{
  intereses?: string | string[];
  envio?: string | string[];
}>;

/**
 * Página de gracias del formulario de contacto (spec 018).
 * Con `cacheComponents`, lo que lee la dirección va dentro de `Suspense`; los enlaces de abajo son estáticos.
 */
export default function GraciasPage({
  searchParams,
}: {
  searchParams: ThanksParams;
}) {
  return (
    <main className="py-16 lg:py-24">
      <Container>
        <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
          <ThanksContent searchParams={searchParams} />
        </Suspense>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link
            href={catalogHref()}
            className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-primary underline underline-offset-4"
          >
            Ver catálogo completo
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="font-display text-sm font-semibold text-primary underline underline-offset-4"
          >
            Volver al inicio
          </Link>
        </div>
      </Container>
    </main>
  );
}

async function ThanksContent({ searchParams }: { searchParams: ThanksParams }) {
  const params = await searchParams;
  const failed = params.envio === "whatsapp";
  const catalog = await getCatalogProducts();
  const { products } =
    catalog.status === "ok"
      ? thanksProducts(
          catalog.products,
          interestCatalogSlugs(params.intereses),
          heroPicks,
        )
      : { products: [] };

  return (
    <>
      <section aria-labelledby="gracias-titulo" className="max-w-2xl">
        {failed ? (
          <MessageCircleWarning
            className="size-12 text-accent"
            aria-hidden="true"
          />
        ) : (
          <CheckCircle2 className="size-12 text-accent" aria-hidden="true" />
        )}
        <h1
          id="gracias-titulo"
          className="mt-5 text-[32px] leading-tight font-bold tracking-tight text-primary md:text-[44px]"
        >
          {failed
            ? "No pudimos registrar tu solicitud."
            : "¡Gracias! Recibimos tu solicitud."}
        </h1>
        {failed ? (
          <>
            <p className="mt-4 text-lg text-foreground/80">
              Envíanosla por WhatsApp y te atendemos.
            </p>
            <ThanksWhatsApp
              mode="fallback"
              className={ctaVariants({ size: "lg", className: "mt-8" })}
            >
              <WhatsAppIcon className="size-5" />
              Enviar por WhatsApp
            </ThanksWhatsApp>
          </>
        ) : (
          <>
            <p className="mt-4 text-lg text-foreground/80">
              Te escribiremos por WhatsApp en horario de atención:
            </p>
            <ul className="mt-3 space-y-1 text-base text-foreground">
              {hoursText.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-muted-foreground">
              ¿Prefieres escribirnos ahora?
            </p>
            <ThanksWhatsApp
              mode="sent"
              className={ctaVariants({ variant: "outline", className: "mt-3" })}
            >
              <WhatsAppIcon className="size-5" />
              Abrir WhatsApp
            </ThanksWhatsApp>
          </>
        )}
      </section>

      {products.length ? (
        <div className="mt-16 lg:mt-20">
          <ThanksCarousel products={products} />
        </div>
      ) : null}
    </>
  );
}
