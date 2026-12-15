"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { quoteUrl } from "@/config/site";
import { aromaHref, aromas } from "@/data/aromas";
import { categories, type Category } from "@/data/categories";
import { catalogHref } from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { Container, Cta, Reveal, SectionHeading, WhatsAppIcon } from "./primitives";

function Chips({ category }: { category: Category }) {
  if (category.swatches) {
    return (
      <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-3">
        {category.swatches.map((s) => (
          <li key={s.name} className="flex items-center gap-2 text-sm text-foreground">
            <span
              className="size-6 rounded-full border border-border"
              style={{ backgroundColor: s.color }}
              aria-hidden="true"
            />
            {s.name}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="mt-5 flex flex-wrap gap-2">
      {category.examples.map((ex) => (
        <li key={ex} className="rounded-full bg-mist px-3 py-1 text-sm text-foreground">
          {ex}
        </li>
      ))}
    </ul>
  );
}

function CatalogLink({ name, slug }: { name: string; slug: string }) {
  return (
    <Link
      href={catalogHref(slug)}
      aria-label={`Ver ${name} en el catálogo`}
      className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-display text-sm font-semibold text-primary underline-offset-4 hover:underline"
    >
      Ver catálogo
      <ArrowRight
        className="size-4 text-accent transition-transform group-hover:translate-x-1"
        strokeWidth={2}
        aria-hidden="true"
      />
    </Link>
  );
}

function CategoryCard({ category }: { category: Category }) {
  const Icon = category.icon;
  const featured = category.featured;
  return (
    <article
      className={cn(
        "group flex h-full overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/25",
        featured ? "flex-col md:flex-row" : "flex-col",
      )}
    >
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <span className="flex size-11 items-center justify-center rounded-full bg-soft-orange text-primary">
          <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
        </span>
        {featured ? (
          <p className="mt-5 font-display text-xs font-semibold tracking-widest text-accent-ink uppercase">
            Línea insignia
          </p>
        ) : null}
        <h3
          className={cn(
            "font-semibold tracking-tight text-primary",
            featured ? "mt-2 text-2xl md:text-[28px]" : "mt-5 text-xl",
          )}
        >
          {category.name}
        </h3>
        <p className="mt-2 text-base text-muted-foreground">{category.description}</p>
        <Chips category={category} />
        <div className="mt-auto">
          <CatalogLink name={category.name} slug={category.catalogSlug} />
        </div>
      </div>
      {featured ? (
        <div className="aspect-[16/10] md:aspect-auto md:w-[44%] md:shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={featured.image}
            srcSet={`${featured.imageSmall} 640w, ${featured.image} 1200w`}
            sizes="(min-width: 1024px) 320px, (min-width: 768px) 44vw, 100vw"
            alt={featured.alt}
            loading="lazy"
            width={1200}
            height={1200}
            className="size-full object-cover"
            style={featured.position ? { objectPosition: featured.position } : undefined}
          />
        </div>
      ) : null}
    </article>
  );
}

export function Products() {
  return (
    <section id="productos" className="py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="Productos"
          title="Todo lo que necesitas para formular."
          text="Más de 300 productos. Elige una categoría y cotiza por WhatsApp."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, i) => (
            <Reveal
              key={category.id}
              delay={(i % 3) * 0.06}
              className={cn(category.featured && "md:col-span-2")}
            >
              <CategoryCard category={category} />
            </Reveal>
          ))}
          <Reveal delay={0.12}>
            <div className="flex h-full flex-col rounded-2xl bg-primary p-6 text-primary-foreground md:p-7">
              <h3 className="text-xl font-semibold tracking-tight">¿No encuentras lo que buscas?</h3>
              <p className="mt-2 text-base text-primary-foreground/85">
                Pregúntanos por cualquier insumo: te decimos si lo manejamos y en qué presentación.
              </p>
              <Cta href={quoteUrl()} className="mt-auto self-start">
                <WhatsAppIcon className="size-5" />
                Preguntar
              </Cta>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

export function Aromas() {
  return (
    <section aria-labelledby="aromas-titulo" className="bg-mist py-20 lg:py-24">
      <Container>
        <Carousel opts={{ align: "start", dragFree: true }} aria-label="Aromas favoritos">
          <div className="flex items-end justify-between gap-4">
            <Reveal>
              <h2
                id="aromas-titulo"
                className="text-[28px] leading-tight font-bold tracking-tight text-primary md:text-[40px]"
              >
                Aromas favoritos
              </h2>
            </Reveal>
            <div className="flex shrink-0 gap-2">
              <CarouselPrevious
                aria-label="Aromas anteriores"
                className="static size-11 translate-y-0 rounded-full border-input bg-background text-primary"
              />
              <CarouselNext
                aria-label="Más aromas"
                className="static size-11 translate-y-0 rounded-full border-input bg-background text-primary"
              />
            </div>
          </div>
          <CarouselContent className="mt-8 -ml-4">
            {aromas.map((aroma) => (
              <CarouselItem
                key={aroma.name}
                className="basis-[62%] pl-4 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
              >
                <Link
                  href={aromaHref(aroma)}
                  aria-label={`Ver la esencia ${aroma.name} en el catálogo`}
                  className="group flex h-full flex-col items-center rounded-2xl bg-background p-5 text-center transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span
                    className="size-24 rounded-full"
                    style={{
                      backgroundImage: `radial-gradient(circle at 30% 30%, ${aroma.from}, ${aroma.to})`,
                    }}
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-primary">{aroma.name}</h3>
                  <span className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/30 px-4 font-display text-xs font-semibold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    Ver en catálogo
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
        <p className="mt-8 max-w-2xl text-base text-foreground">
          ¿Buscas un aroma específico? Tenemos más de 250 entre hidrosolubles y corazón.{" "}
          <Link
            href={catalogHref(undefined, { line: "Esencias" })}
            className="font-semibold text-primary underline underline-offset-4"
          >
            Ver todas las esencias en el catálogo.
          </Link>
        </p>
      </Container>
    </section>
  );
}
