"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { ArrowUpRight, Check, Clock, MapPin, Navigation, Phone, Quote, Recycle } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { quoteUrl, site } from "@/config/site";
import {
  faqs,
  industries,
  pillars,
  pricingPlans,
  returnableContainers,
  shippingPoints,
  steps,
  testimonials,
} from "@/data/content";
import { MEXICO_DOTS, MEXICO_PATH, MEXICO_VIEWBOX } from "@/data/mexico-map";
import { branchClock, formatSpan, openStatus, rowIndexFor } from "@/lib/hours";
import { cn } from "@/lib/utils";

import { Container, Cta, Reveal, SectionHeading, WhatsAppIcon } from "./primitives";

/** `skus`: el carrusel de SKU de mayoreo, que se arma en el servidor (spec 010). */
export function Wholesale({ skus }: { skus?: ReactNode }) {
  return (
    <section id="mayoreo" className="bg-soft-orange py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Menudeo y mayoreo"
          title="Compra como mejor le convenga a tu negocio."
          text="Desde un litro para probar tu fórmula hasta contenedores de 1,000 L para tu producción."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {pricingPlans.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 0.08}>
              <article
                className={cn(
                  "relative flex h-full flex-col rounded-2xl p-7 md:p-9",
                  plan.highlighted ? "bg-primary text-primary-foreground" : "bg-background text-foreground",
                )}
              >
                {plan.highlighted ? (
                  <span className="absolute top-7 right-7 rounded-full bg-accent px-3 py-1 font-display text-xs font-semibold text-accent-foreground md:top-9 md:right-9">
                    Mejor precio
                  </span>
                ) : null}
                <h3
                  className={cn(
                    "text-2xl font-bold tracking-tight md:text-3xl",
                    plan.highlighted ? "text-primary-foreground" : "text-primary",
                  )}
                >
                  {plan.name}
                </h3>
                <p
                  className={cn(
                    "mt-3 text-base",
                    plan.highlighted ? "text-primary-foreground/85" : "text-muted-foreground",
                  )}
                >
                  {plan.summary}
                </p>
                <ul className="mt-6 space-y-3">
                  {plan.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-base">
                      <Check className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2} aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
        {skus}
        <Reveal className="mt-5">
          <aside
            aria-labelledby="envase-titulo"
            className="flex flex-col gap-5 rounded-2xl border-2 border-dashed border-accent/60 bg-background p-6 md:flex-row md:items-center md:p-8"
          >
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-soft-orange text-accent-ink">
              <Recycle className="size-7" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="flex-1">
              <h3 id="envase-titulo" className="text-xl font-bold tracking-tight text-primary md:text-2xl">
                {returnableContainers.title}
              </h3>
              <p className="mt-2 text-base text-foreground">{returnableContainers.text}</p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Envases que aceptamos">
                {returnableContainers.containers.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-mist px-3 py-1 font-display text-xs font-semibold text-primary"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <a
              href="#sucursal"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full border border-primary/30 px-5 font-display text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground md:self-center"
            >
              <MapPin className="size-4" aria-hidden="true" />
              Ver sucursal
            </a>
          </aside>
        </Reveal>
        <Reveal className="mt-10 flex flex-col items-start gap-3">
          <Cta href={quoteUrl("la lista de precios de mayoreo")} size="lg">
            <WhatsAppIcon className="size-5" />
            Solicita tu lista de precios de mayoreo
          </Cta>
          <p className="text-sm text-muted-foreground">
            Precios antes de IVA. [Confirmar condiciones con el cliente]
          </p>
        </Reveal>
      </Container>
    </section>
  );
}

export function Industries() {
  return (
    <section id="industrias" className="py-20 lg:py-28">
      <Container>
        <SectionHeading eyebrow="Industrias" title="Industrias que atendemos." />
        <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((item, i) => (
            <li key={item.title}>
              <Reveal delay={(i % 3) * 0.06} className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-mist text-primary">
                  <item.icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-primary">{item.title}</h3>
                  <p className="mt-1 text-base text-muted-foreground">{item.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function WhyUs() {
  return (
    <section aria-labelledby="por-que-titulo" id="nosotros" className="relative bg-primary text-primary-foreground">
      <div className="absolute inset-0 dot-pattern-accent" aria-hidden="true" />
      <Container className="relative py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[auto_1fr] lg:gap-20">
          <Reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/valmarti-logo-blanco.svg"
              alt="VALMARTI Soluciones Químicas"
              loading="lazy"
              width={180}
              height={190}
              className="w-[160px] lg:w-[190px]"
            />
          </Reveal>
          <div>
            <Reveal>
              <h2
                id="por-que-titulo"
                className="max-w-xl text-[28px] leading-tight font-bold tracking-tight md:text-[40px]"
              >
                Por qué VALMARTI.
              </h2>
            </Reveal>
            <ul className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2">
              {pillars.map((pillar, i) => (
                <li key={pillar.title}>
                  <Reveal delay={(i % 2) * 0.08}>
                    <pillar.icon className="size-8 text-accent" strokeWidth={1.5} aria-hidden="true" />
                    <h3 className="mt-4 text-xl font-semibold tracking-tight">{pillar.title}</h3>
                    <p className="mt-2 text-base text-primary-foreground/85">{pillar.text}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function HowToBuy() {
  return (
    <section id="como-comprar" className="py-20 lg:py-28">
      <Container>
        <SectionHeading eyebrow="Cómo comprar" title="Tres pasos y listo." />
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              {i < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-7 right-0 left-[4.5rem] hidden border-t-[3px] border-dotted border-accent/60 md:block"
                />
              ) : null}
              <Reveal delay={i * 0.1}>
                <span className="flex size-14 items-center justify-center rounded-full bg-primary font-display text-xl font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-xl font-semibold tracking-tight text-primary">{step.title}</h3>
                <p className="mt-2 max-w-xs text-base text-muted-foreground">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal className="mt-12">
          <Cta href={quoteUrl()} size="lg">
            <WhatsAppIcon className="size-5" />
            Empezar mi cotización
          </Cta>
        </Reveal>
      </Container>
    </section>
  );
}

export function Coverage() {
  return (
    <section aria-labelledby="cobertura-titulo" className="bg-mist py-20 lg:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <svg viewBox={MEXICO_VIEWBOX} role="img" aria-label="Mapa de México con cobertura nacional" className="w-full">
            <path d={MEXICO_PATH} className="fill-background" />
            {MEXICO_DOTS.map(([x, y], i) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={i % 9 === 0 ? 4.2 : 2.6}
                className="fill-accent"
                opacity={i % 9 === 0 ? 1 : 0.55}
              />
            ))}
          </svg>
        </Reveal>
        <div>
          <Reveal>
            <h2
              id="cobertura-titulo"
              className="text-[28px] leading-tight font-bold tracking-tight text-primary md:text-[40px]"
            >
              Cobertura de envíos.
            </h2>
            <p className="mt-4 text-base text-foreground md:text-lg">
              Enviamos a toda la República Mexicana desde Ecatepec, Estado de México. Si estás cerca, también
              puedes recoger tu pedido en nuestra sucursal.
            </p>
          </Reveal>
          <ul className="mt-8 space-y-4">
            {shippingPoints.map((point, i) => (
              <li key={point.text}>
                <Reveal delay={i * 0.08} className="flex items-center gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background text-primary">
                    <point.icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="font-display text-base font-medium text-primary">{point.text}</span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

const currentMinute = () => Math.floor(Date.now() / 60_000);
function subscribeMinute(onChange: () => void) {
  const timer = window.setInterval(onChange, 15_000);
  return () => window.clearInterval(timer);
}

/** Horario en dos columnas, con el día de hoy resaltado y el estado de abierto o cerrado. */
function BranchHours() {
  const { hours } = site.branch;
  // El estado depende de la hora actual: solo se calcula en el navegador, y se renueva cada minuto.
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute * 60_000);
  const status = now ? openStatus(hours, now) : null;
  const today = now ? rowIndexFor(hours, branchClock(now).day) : -1;

  return (
    <div>
      <div className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold text-primary">Horario</span>
        {status && (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-display text-xs font-semibold",
              status.open ? "bg-whatsapp/15 text-primary" : "bg-mist text-muted-foreground",
            )}
          >
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", status.open ? "bg-whatsapp" : "bg-muted-foreground")}
            />
            {status.text}
          </span>
        )}
      </div>
      <table className="mt-3 w-full border-collapse text-[15px]">
        <caption className="sr-only">Horario de atención de la sucursal</caption>
        <tbody>
          {hours.map((row, i) => (
            <tr
              key={row.days}
              aria-current={i === today ? "date" : undefined}
              className={cn("border-t border-border align-top first:border-t-0", i === today && "bg-soft-orange")}
            >
              <th scope="row" className="py-2 pl-2 pr-4 text-left font-medium whitespace-nowrap text-foreground">
                {row.days}
                {i === today && <span className="ml-1.5 text-xs font-semibold text-accent-ink">Hoy</span>}
              </th>
              <td className="py-2 pr-2 text-right tabular-nums">
                {row.spans.length ? (
                  row.spans.map((span) => (
                    <span key={span[0]} className="block whitespace-nowrap text-foreground">
                      {formatSpan(span)}
                    </span>
                  ))
                ) : (
                  <span className="text-muted-foreground">Cerrado</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Branch() {
  const { branch } = site;
  return (
    <section id="sucursal" aria-labelledby="sucursal-titulo" className="py-20 lg:py-28">
      <Container>
        <Reveal>
          <h2
            id="sucursal-titulo"
            className="text-[28px] leading-tight font-bold tracking-tight text-primary md:text-[40px]"
          >
            Visita nuestra sucursal.
          </h2>
          <p className="mt-4 max-w-2xl text-base text-foreground md:text-lg">
            Recoge tu pedido, conoce los productos y trae tu tambo, olla o porrón para pagar solo el producto.
          </p>
        </Reveal>
        <Reveal className="mt-10 grid overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="flex flex-col p-7 md:p-9">
            <p className="font-display text-xs font-semibold uppercase tracking-widest text-accent-ink">
              {branch.city}
            </p>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-primary md:text-3xl">
              VALMARTI Soluciones Químicas
            </h3>
            <dl className="mt-6 space-y-4 text-base">
              <div className="flex gap-3">
                <dt className="sr-only">Dirección</dt>
                <MapPin className="mt-0.5 size-5 shrink-0 text-accent-ink" strokeWidth={1.8} aria-hidden="true" />
                <dd>
                  <address className="not-italic text-foreground">
                    {branch.street}, {branch.neighborhood}
                    <br />
                    {branch.postalCode} {branch.city}, {branch.state}
                  </address>
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="sr-only">Horario</dt>
                <Clock className="mt-0.5 size-5 shrink-0 text-accent-ink" strokeWidth={1.8} aria-hidden="true" />
                <dd className="flex-1">
                  <BranchHours />
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="sr-only">Teléfono y WhatsApp</dt>
                <Phone className="mt-0.5 size-5 shrink-0 text-accent-ink" strokeWidth={1.8} aria-hidden="true" />
                <dd>
                  <a href={site.phoneHref} className="font-semibold text-primary underline underline-offset-4">
                    {site.phoneDisplay}
                  </a>{" "}
                  <span className="text-muted-foreground">· teléfono y WhatsApp</span>
                </dd>
              </div>
              <div className="flex gap-3">
                <dt className="sr-only">Envase a cambio</dt>
                <Recycle className="mt-0.5 size-5 shrink-0 text-accent-ink" strokeWidth={1.8} aria-hidden="true" />
                <dd className="text-foreground">Trae tu tambo, olla o porrón y paga solo el producto.</dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
              <Cta href={branch.directionsUrl} size="lg">
                <Navigation className="size-5" aria-hidden="true" />
                Cómo llegar
              </Cta>
              <a
                href={branch.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-primary/30 px-5 font-display text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Ver en Google Maps
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="relative min-h-[320px] bg-mist lg:min-h-[440px]">
            <iframe
              src={branch.embedUrl}
              title={`Mapa de la sucursal de VALMARTI en ${branch.street}, ${branch.city}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 size-full border-0"
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export function Testimonials() {
  return (
    <section aria-labelledby="testimonios-titulo" className="py-20 lg:py-28">
      <Container>
        <Reveal>
          <h2
            id="testimonios-titulo"
            className="text-[28px] leading-tight font-bold tracking-tight text-primary md:text-[40px]"
          >
            Lo que dicen nuestros clientes.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <figure className="flex h-full flex-col rounded-2xl border border-dashed border-input p-7">
                <Quote className="size-7 text-accent" strokeWidth={1.5} aria-hidden="true" />
                <blockquote className="mt-4 flex-1 text-base text-muted-foreground">{t.quote}</blockquote>
                <figcaption className="mt-6">
                  <p className="font-display text-base font-semibold text-primary">{t.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {t.business} · {t.city}
                  </p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Faq() {
  return (
    <section id="preguntas" className="bg-mist py-20 lg:py-28">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <SectionHeading
          eyebrow="Preguntas"
          title="Preguntas frecuentes."
          text="Si no ves tu duda aquí, escríbenos y te respondemos por WhatsApp."
        />
        <Reveal>
          <Accordion type="single" collapsible className="rounded-2xl bg-background px-6 md:px-8">
            {faqs.map((faq, i) => (
              <AccordionItem key={faq.q} value={`faq-${i}`} className="border-border last:border-b-0">
                <AccordionTrigger className="min-h-14 py-5 text-left font-display text-base font-semibold text-primary hover:no-underline md:text-lg">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-base text-foreground">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </Container>
    </section>
  );
}
