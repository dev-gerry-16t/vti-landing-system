import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";

import { quoteUrl } from "@/config/site";
import { stats } from "@/data/content";
import { catalogHref } from "@/lib/catalog";

import { HeroSphere } from "./HeroSphere";
import { ctaVariants } from "./cta-variants";
import { Container, Cta, Eyebrow, Reveal, WhatsAppIcon } from "./primitives";

const trust = ["+300 productos", "Menudeo y mayoreo", "Asesoría técnica"];

/** `visual`: la esfera que se convierte en lista de precios, armada en el servidor (spec 016). */
export function Hero({ visual }: { visual?: ReactNode }) {
  return (
    <section id="inicio" className="relative overflow-hidden dot-pattern">
      <Container className="grid items-center gap-10 pt-12 pb-16 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pt-20 lg:pb-24">
        <div>
          <Eyebrow>Soluciones Químicas</Eyebrow>
          <h1 className="mt-5 text-[38px] leading-[1.05] font-bold tracking-tight text-primary sm:text-5xl lg:text-[64px]">
            Materia prima para productos de limpieza e higiene.
          </h1>
          <p className="mt-6 max-w-xl text-base text-foreground md:text-lg">
            Esencias, colorantes, polímeros y químicos para fabricar detergentes, suavizantes,
            multiusos y más. Calidad constante, lote tras lote, con envíos a todo México.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Cta href={quoteUrl()} size="lg">
              <WhatsAppIcon className="size-5" />
              Cotizar por WhatsApp
            </Cta>
            <Link href={catalogHref()} className={ctaVariants({ variant: "outline", size: "lg" })}>
              Ver catálogo
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-display text-sm font-medium text-primary">
            {trust.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 text-accent" strokeWidth={2} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[560px]">
          {visual ?? <HeroSphere />}
        </div>
      </Container>
    </section>
  );
}

export function Stats() {
  return (
    <section aria-label="VALMARTI en cifras" className="border-y border-border bg-background">
      <Container>
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08} className="px-2 py-8 text-center lg:py-12">
              <div className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-muted-foreground md:text-base">{stat.label}</dt>
                <dd className="font-display text-3xl font-bold tracking-tight text-primary md:text-5xl">
                  {stat.value}
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </Container>
    </section>
  );
}
