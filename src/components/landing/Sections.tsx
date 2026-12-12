"use client";

import { Check, Quote } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { quoteUrl } from "@/config/site";
import { faqs, industries, pillars, pricingPlans, shippingPoints, steps, testimonials } from "@/data/content";
import { MEXICO_DOTS, MEXICO_PATH, MEXICO_VIEWBOX } from "@/data/mexico-map";
import { cn } from "@/lib/utils";

import { Container, Cta, Reveal, SectionHeading, WhatsAppIcon } from "./primitives";

export function Wholesale() {
  return (
    <section id="mayoreo" className="bg-soft-orange py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Menudeo y mayoreo"
          title="Compra como mejor le convenga a tu negocio."
          text="Desde un litro para probar tu fórmula hasta tambos para tu producción."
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
              Enviamos a toda la República Mexicana. [Ciudad/zona base y opción de recoger en sucursal por
              confirmar].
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
