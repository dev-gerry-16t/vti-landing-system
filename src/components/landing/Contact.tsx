"use client";

import Link from "next/link";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";

import { Isotipo } from "@/components/brand/Isotipo";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { buildWhatsAppUrl, quoteUrl, site } from "@/config/site";
import { categories } from "@/data/categories";
import { buildContactMessage, CLIENT_TYPES, contactSchema, type ContactData } from "@/lib/contact";

import { Container, Cta, ctaVariants, Reveal, SectionHeading, WhatsAppIcon } from "./primitives";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-titulo" className="relative overflow-hidden bg-accent">
      <Isotipo className="pointer-events-none absolute -right-24 -bottom-32 size-[380px] text-primary-foreground opacity-25 md:size-[520px]" />
      <Container className="relative py-20 lg:py-28">
        <Reveal className="max-w-2xl">
          <h2
            id="cta-titulo"
            className="text-4xl leading-tight font-bold tracking-tight text-primary-foreground md:text-6xl"
          >
            ¿Listo para fabricar tus productos?
          </h2>
          <p className="mt-5 font-display text-lg font-semibold text-primary-deep md:text-xl">
            Cotiza hoy y recibe atención directa de un asesor.
          </p>
          <div className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <Cta href={quoteUrl()} variant="white" size="lg">
              <WhatsAppIcon className="size-5" />
              Cotizar por WhatsApp
            </Cta>
            <a
              href={site.phoneHref}
              className="inline-flex min-h-11 items-center font-display text-base font-semibold text-primary-deep underline underline-offset-4"
            >
              o llámanos al {site.phoneDisplay}
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error: string | undefined;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="font-display text-sm font-semibold text-primary">
        {label}
        {optional ? <span className="font-sans font-normal text-muted-foreground"> (opcional)</span> : null}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClass = "h-12 rounded-xl border-input bg-background px-4 text-base md:text-base";

export function ContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      nombre: "",
      empresa: "",
      ciudad: "",
      whatsapp: "",
      tipo: "Emprendedor",
      productos: [],
      mensaje: "",
    },
  });

  const onSubmit = (data: ContactData) => {
    window.open(buildWhatsAppUrl(buildContactMessage(data)), "_blank", "noopener,noreferrer");
  };

  return (
    <section id="contacto" className="py-20 lg:py-28">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Contacto"
            title="Cuéntanos qué necesitas."
            text="Llena el formulario y se abrirá WhatsApp con tu solicitud lista para enviar."
          />
          <Reveal className="mt-8 space-y-2 font-display text-base font-medium text-primary">
            <p>
              WhatsApp:{" "}
              <a href={quoteUrl()} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                {site.whatsappDisplay}
              </a>
            </p>
            <p>
              Tel.:{" "}
              <a href={site.phoneHref} className="underline underline-offset-4">
                {site.phoneDisplay}
              </a>
            </p>
          </Reveal>
        </div>

        <Reveal>
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="grid gap-6 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2 md:p-9"
          >
            <Field id="nombre" label="Nombre" error={errors.nombre?.message}>
              <Input
                id="nombre"
                autoComplete="name"
                maxLength={80}
                aria-invalid={Boolean(errors.nombre)}
                aria-describedby={errors.nombre ? "nombre-error" : undefined}
                className={inputClass}
                {...register("nombre")}
              />
            </Field>
            <Field id="empresa" label="Empresa" optional error={errors.empresa?.message}>
              <Input id="empresa" autoComplete="organization" maxLength={80} className={inputClass} {...register("empresa")} />
            </Field>
            <Field id="ciudad" label="Ciudad / Estado" error={errors.ciudad?.message}>
              <Input
                id="ciudad"
                autoComplete="address-level2"
                maxLength={80}
                aria-invalid={Boolean(errors.ciudad)}
                aria-describedby={errors.ciudad ? "ciudad-error" : undefined}
                className={inputClass}
                {...register("ciudad")}
              />
            </Field>
            <Field id="whatsapp" label="WhatsApp" error={errors.whatsapp?.message}>
              <Input
                id="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={20}
                aria-invalid={Boolean(errors.whatsapp)}
                aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
                className={inputClass}
                {...register("whatsapp")}
              />
            </Field>

            <fieldset className="sm:col-span-2">
              <legend className="font-display text-sm font-semibold text-primary">Tipo de cliente</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {CLIENT_TYPES.map((type) => (
                  <label key={type} className="cursor-pointer">
                    <input type="radio" value={type} className="peer sr-only" {...register("tipo")} />
                    <span className="inline-flex min-h-11 items-center rounded-full border border-input px-4 font-display text-sm font-medium text-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                      {type}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="sm:col-span-2">
              <legend className="font-display text-sm font-semibold text-primary">
                Productos de interés
                <span className="font-sans font-normal text-muted-foreground"> (elige uno o varios)</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <label key={category.id} className="cursor-pointer">
                    <input type="checkbox" value={category.name} className="peer sr-only" {...register("productos")} />
                    <span className="inline-flex min-h-11 items-center rounded-full border border-input px-4 text-sm text-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                      {category.name}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="sm:col-span-2">
              <Field id="mensaje" label="Mensaje" optional error={errors.mensaje?.message}>
                <Textarea
                  id="mensaje"
                  rows={4}
                  maxLength={600}
                  placeholder="Producto, presentación y cantidad que necesitas."
                  className="rounded-xl border-input bg-background px-4 py-3 text-base md:text-base"
                  {...register("mensaje")}
                />
              </Field>
            </div>

            <button
              type="submit"
              className={ctaVariants({ size: "lg", className: "sm:col-span-2 sm:justify-self-start" })}
            >
              <Send className="size-5" strokeWidth={1.5} aria-hidden="true" />
              Enviar por WhatsApp
            </button>
            <p className="text-xs text-muted-foreground sm:col-span-2">
              Usamos tus datos para atender tu solicitud. Consulta nuestro{" "}
              <Link href="/aviso-de-privacidad" className="font-semibold text-primary underline underline-offset-4">
                aviso de privacidad
              </Link>
              .
            </p>
          </form>
        </Reveal>
      </Container>
    </section>
  );
}
