"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useCallback, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Turnstile } from "@/components/account/Turnstile";
import { Isotipo } from "@/components/brand/Isotipo";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { quoteUrl, site } from "@/config/site";
import { categories } from "@/data/categories";
import { trackContactLead } from "@/lib/analytics";
import {
  buildContactMessage,
  CLIENT_TYPES,
  CONTACT_FALLBACK_KEY,
  CONTACT_SENT_KEY,
  contactPayload,
  contactSchema,
  thanksHref,
  type ContactData,
} from "@/lib/contact";
import { publicSupabaseEnv } from "@/lib/supabase/env";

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

/** ¿Ya se envió una solicitud en esta visita (pestaña)? Lo guarda `sessionStorage`; en el servidor, no. */
const noSubscribe = () => () => {};
function readSentInVisit() {
  try {
    return sessionStorage.getItem(CONTACT_SENT_KEY) === "1";
  } catch {
    return false;
  }
}

export function ContactForm() {
  const router = useRouter();
  // El token de Turnstile se lee de una ref para poder esperarlo al enviar, como en el carrito.
  const token = useRef<string | null>(null);
  const captchaFailed = useRef(false);
  const trap = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [sentNow, setSentNow] = useState(false);
  const sentBefore = useSyncExternalStore(noSubscribe, readSentInVisit, () => false);
  const sent = sentNow || sentBefore;
  const onToken = useCallback((value: string | null) => {
    token.current = value;
    if (value) captchaFailed.current = false;
  }, []);
  const onCaptchaError = useCallback(() => {
    captchaFailed.current = true;
  }, []);
  const {
    register,
    handleSubmit,
    setValue,
    control,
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

  // Los chips de productos se controlan a mano: así siempre viaja exactamente lo marcado.
  const productos = useWatch({ control, name: "productos" });
  const toggleProducto = (id: string) => {
    const next = productos.includes(id) ? productos.filter((item) => item !== id) : [...productos, id];
    setValue("productos", next, { shouldDirty: true });
  };

  // Guarda la solicitud (spec 018). Si no se puede, «Gracias» ofrece mandarla por WhatsApp.
  const onSubmit = async (data: ContactData) => {
    if (sending) return;
    setSending(true);
    let saved = false;
    try {
      const env = publicSupabaseEnv();
      if (env) {
        const needsCaptcha = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
        const captchaToken = needsCaptcha ? await waitForToken(token, captchaFailed) : null;
        if (!needsCaptcha || captchaToken) {
          const response = await fetch(`${env.url}/functions/v1/web-contact`, {
            method: "POST",
            headers: { "Content-Type": "application/json", apikey: env.key },
            body: JSON.stringify({
              token: captchaToken,
              trap: trap.current?.value ?? "",
              contact: contactPayload(data),
            }),
          });
          saved = response.ok;
        }
      }
    } catch {
      saved = false;
    }
    if (saved) {
      trackContactLead();
      try {
        sessionStorage.setItem(CONTACT_SENT_KEY, "1");
      } catch {
        // Sin sessionStorage, el aviso solo dura mientras siga abierta la página.
      }
      // Al regresar de «Gracias», Next conserva el estado: se ve el aviso, no el botón en «Enviando…».
      setSentNow(true);
      setSending(false);
      router.push(thanksHref(data.productos));
      return;
    }
    try {
      sessionStorage.setItem(CONTACT_FALLBACK_KEY, buildContactMessage(data));
    } catch {
      // Sin sessionStorage, «Gracias» usa el mensaje genérico de cotizar.
    }
    setSending(false);
    router.push("/gracias?envio=whatsapp");
  };

  return (
    <section id="contacto" className="py-20 lg:py-28">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Contacto"
            title="Cuéntanos qué necesitas."
            text="Llena el formulario y te escribiremos por WhatsApp."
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
          {sent ? (
            <div role="status" className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6 md:p-9">
              <CheckCircle2 className="size-10 text-accent" aria-hidden="true" />
              <h3 className="text-2xl font-bold tracking-tight text-primary">¡Gracias! Ya recibimos tu solicitud.</h3>
              <p className="text-base text-foreground/80">
                Nos pondremos en contacto contigo pronto por WhatsApp. Si necesitas algo más, escríbenos al{" "}
                <a href={quoteUrl()} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">
                  {site.whatsappDisplay}
                </a>
                .
              </p>
            </div>
          ) : (
            <form
              onSubmit={(event) => void handleSubmit(onSubmit)(event)}
              noValidate
              className="system-type relative grid gap-6 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2 md:p-9"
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
                      <input
                        type="checkbox"
                        name="productos"
                        value={category.id}
                        checked={productos.includes(category.id)}
                        onChange={() => toggleProducto(category.id)}
                        className="peer sr-only"
                      />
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

              {/* Campo trampa: las personas no lo ven; si llega lleno, la base no guarda nada. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="sitio_web">Sitio web</label>
                <input ref={trap} id="sitio_web" name="sitio_web" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <div className="sm:col-span-2">
                <Turnstile action="contacto" onToken={onToken} onError={onCaptchaError} />
              </div>
              <button
                type="submit"
                disabled={sending}
                aria-busy={sending}
                className={ctaVariants({ size: "lg", className: "sm:col-span-2 sm:justify-self-start disabled:opacity-70" })}
              >
                {sending ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-5" strokeWidth={1.5} aria-hidden="true" />
                )}
                {sending ? "Enviando…" : "Enviar solicitud"}
              </button>
              <p className="text-xs text-muted-foreground sm:col-span-2">
                Usamos tus datos para atender tu solicitud. Consulta nuestro{" "}
                <Link href="/aviso-de-privacidad" className="font-semibold text-primary underline underline-offset-4">
                  aviso de privacidad
                </Link>
                .
              </p>
            </form>
          )}
        </Reveal>
      </Container>
    </section>
  );
}

// Espera el token del captcha hasta 8 s; corta antes si Cloudflare ya avisó que falló.
async function waitForToken(token: { current: string | null }, failed: { current: boolean }, ms = 8000) {
  const until = Date.now() + ms;
  while (!token.current && !failed.current && Date.now() < until) {
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return token.current;
}
