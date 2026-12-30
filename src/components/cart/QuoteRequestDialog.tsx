"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, ExternalLink, FileText, Loader2, UserRound } from "lucide-react";

import { EmailSuggestion } from "@/components/account/EmailSuggestion";
import { GoogleButton } from "@/components/account/GoogleButton";
import { SpamTip } from "@/components/account/SpamTip";
import { Turnstile } from "@/components/account/Turnstile";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { trackItems, trackQuoteSent } from "@/lib/analytics";
import type { CartItem } from "@/lib/cart";
import { cart } from "@/lib/cart-store";
import { money } from "@/lib/catalog";
import {
  emptyQuoteRequest,
  normalizeMxPhone,
  quoteErrorMessage,
  quotePayload,
  validateQuoteRequest,
  type QuoteRequestData,
  type QuoteRequestErrors,
  type QuoteResult,
} from "@/lib/quote-request";
import { daysText, useQuoteValidityDays, validUntilText } from "@/lib/quote-validity";
import { createClient } from "@/lib/supabase/client";
import { publicSupabaseEnv } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

const primaryClass =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 font-display text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
const secondaryClass =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-6 font-display text-sm font-semibold text-primary transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const fieldClass =
  "h-11 w-full rounded-xl border border-border bg-white px-3.5 text-base text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary/30 read-only:bg-mist read-only:text-muted-foreground md:text-sm";

type Account = { email: string; accessToken: string } | null;

function Field({
  label,
  error,
  optional,
  children,
}: {
  label: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between text-sm font-semibold text-foreground">
        {label}
        {optional && <span className="text-xs font-normal text-muted-foreground">Opcional</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs font-semibold text-accent-ink">{error}</span>}
    </label>
  );
}

/**
 * Guarda en la cuenta lo que la persona escribió al cotizar, para no volver a pedírselo y para mostrar su
 * nombre. Va en user_metadata (solo de esa cuenta). Si falla, no pasa nada: la cotización ya quedó.
 */
async function saveProfile(data: QuoteRequestData) {
  const supabase = createClient();
  if (!supabase) return;
  const { data: current } = await supabase.auth.getUser();
  const meta = current.user?.user_metadata ?? {};
  const next = {
    full_name: data.nombre,
    whatsapp: normalizeMxPhone(data.whatsapp) ?? data.whatsapp,
    company: data.empresa,
    city: data.ciudad,
  };
  const changed = (Object.keys(next) as (keyof typeof next)[]).some((key) => (meta[key] ?? "") !== next[key]);
  if (changed) await supabase.auth.updateUser({ data: next });
}

/** Lee la sesión y los datos guardados de la persona para llenar el formulario. */
async function loadAccount(): Promise<{ account: Account; data: Partial<QuoteRequestData> }> {
  const supabase = createClient();
  if (!supabase) return { account: null, data: {} };
  const { data: sessionData } = await supabase.auth.getSession();
  const session = sessionData.session;
  if (!session?.user.email) return { account: null, data: {} };

  // Primero lo guardado en la cuenta (se guarda al cotizar); encima, el cliente ligado en la base.
  const meta = session.user.user_metadata ?? {};
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  const data: Partial<QuoteRequestData> = {
    correo: session.user.email,
    nombre: text(meta.full_name) || text(meta.name),
    whatsapp: text(meta.whatsapp),
    empresa: text(meta.company),
    ciudad: text(meta.city),
  };
  // Spec 037: al entrar desde el carrito, liga lo que el chat guardó con este correo.
  await supabase.rpc("claim_my_customer");
  const { data: customer } = await supabase.rpc("my_customer");
  if (customer && typeof customer === "object") {
    const c = customer as { name?: string | null; phone?: string | null; company?: string | null; city?: string | null };
    if (c.name) data.nombre = c.name;
    if (c.phone) data.whatsapp = c.phone.replace(/^\+52/, "");
    if (c.company) data.empresa = c.company;
    if (c.city) data.ciudad = c.city;
  }
  return { account: { email: session.user.email, accessToken: session.access_token }, data };
}

/** Modal «Solicitar cotización» del carrito (spec 002). */
export function QuoteRequestDialog({
  open,
  onOpenChange,
  items,
  whatsappHref,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CartItem[];
  whatsappHref: string;
}) {
  const [form, setForm] = useState<QuoteRequestData>(emptyQuoteRequest);
  const [errors, setErrors] = useState<QuoteRequestErrors>({});
  const [account, setAccount] = useState<Account>(null);
  // El captcha solo se pide sin sesión; el token se lee de una ref para poder esperarlo al enviar.
  const token = useRef<string | null>(null);
  const captchaFailed = useRef(false);
  const [captchaError, setCaptchaError] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState<"send" | "google" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuoteResult | null>(null);
  const validityDays = useQuoteValidityDays();
  const [googleOff, setGoogleOff] = useState(!GOOGLE_CLIENT_ID);

  const onToken = useCallback((value: string | null) => {
    token.current = value;
    if (value) {
      captchaFailed.current = false;
      setCaptchaError(false);
    }
  }, []);
  const onCaptchaError = useCallback(() => {
    captchaFailed.current = true;
  }, []);

  // Al abrir: si hay sesión, el formulario se llena con los datos de la cuenta.
  useEffect(() => {
    if (!open) return;
    trackItems("begin_checkout", items);
    let cancelled = false;
    loadAccount().then(({ account: found, data }) => {
      if (cancelled) return;
      setAccount(found);
      if (found) setForm((current) => ({ ...current, ...data }));
    });
    return () => {
      cancelled = true;
    };
    // Una vez por apertura: los renglones no cambian con el modal abierto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function close(nextOpen: boolean) {
    if (busy === "send") return;
    onOpenChange(nextOpen);
    if (!nextOpen) {
      // Next conserva el estado de la página: se limpia al cerrar para empezar de cero.
      setErrors({});
      setError(null);
      setResult(null);
      setBusy(null);
      setCaptchaError(false);
      setResetKey((k) => k + 1);
    }
  }

  function update(field: keyof QuoteRequestData, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  const onGoogleCredential = useCallback(async (credential: string, nonce: string) => {
    const supabase = createClient();
    if (!supabase) return;
    setError(null);
    setBusy("google");
    const { error: idError } = await supabase.auth.signInWithIdToken({ provider: "google", token: credential, nonce });
    if (idError) {
      setBusy(null);
      setError("No se pudo entrar con Google. Llena tus datos abajo.");
      return;
    }
    const { account: found, data } = await loadAccount();
    setAccount(found);
    setForm((current) => ({ ...current, ...data }));
    setBusy(null);
  }, []);
  const onGoogleUnavailable = useCallback(() => setGoogleOff(true), []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const checked = validateQuoteRequest(account ? { ...form, correo: account.email } : form);
    if (!checked.ok) {
      setErrors(checked.errors);
      return;
    }
    const env = publicSupabaseEnv();
    if (!env) {
      setError("La página no está configurada para cotizar. Escríbenos por WhatsApp.");
      return;
    }

    setBusy("send");
    setCaptchaError(false);
    try {
      // Sin sesión: si el captcha aún no termina, se espera unos segundos en vez de frenar al cliente.
      const needsCaptcha = !account && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
      const captchaToken = needsCaptcha ? await waitForToken(token, captchaFailed) : null;
      if (needsCaptcha && !captchaToken) {
        setCaptchaError(true);
        setError(
          googleOff
            ? "No pudimos comprobar tu navegador. Intenta de nuevo o cotiza por WhatsApp."
            : "No pudimos comprobar tu navegador. Entra con Google arriba o cotiza por WhatsApp.",
        );
        return;
      }

      const response = await fetch(`${env.url}/functions/v1/web-quote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: env.key,
          ...(account ? { Authorization: `Bearer ${account.accessToken}` } : {}),
        },
        body: JSON.stringify({ token: captchaToken, ...quotePayload(checked.data, items) }),
      });
      const body = (await response.json().catch(() => ({}))) as Partial<QuoteResult> & { error?: string };
      if (!response.ok || !body.folio) {
        setError(quoteErrorMessage(response.status, body.error));
        return;
      }
      setResult(body as QuoteResult);
      trackQuoteSent(items);
      cart.clear();
      if (account) void saveProfile(checked.data);
    } catch {
      // Sin red: el carrito no se toca.
      setError("No hay conexión. Tu carrito sigue guardado; intenta de nuevo.");
    } finally {
      setBusy(null);
      if (token.current) {
        token.current = null;
        setResetKey((k) => k + 1); // El token de Turnstile sirve una sola vez.
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="system-type max-h-[92dvh] max-w-lg overflow-y-auto rounded-3xl border-border p-6 sm:p-8">
        {result ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto size-12 text-accent" aria-hidden="true" />
            <DialogTitle className="mt-4 font-display text-2xl font-bold text-primary">¡Cotización lista!</DialogTitle>
            <DialogDescription className="mt-2 text-sm text-muted-foreground">
              Folio <strong className="text-foreground">{result.folio}</strong> · Total con IVA{" "}
              <strong className="text-foreground">{money(result.total)} MXN</strong>
            </DialogDescription>
            <p className="mt-4 rounded-xl bg-mist px-4 py-3 text-sm text-foreground/80">
              {result.pdf === "enviado"
                ? `Te enviamos el PDF a ${result.correo}. Puede tardar un par de minutos.`
                : `Tu cotización quedó guardada. No pudimos generar el PDF en este momento: un asesor te lo enviará.`}{" "}
              {validUntilText(result.valid_until)}
            </p>
            {result.pdf === "enviado" && <SpamTip className="mt-3" />}
            <div className="mt-6 grid gap-3">
              <a href={result.link_cotizacion} target="_blank" rel="noopener noreferrer" className={primaryClass}>
                <FileText className="size-4" aria-hidden="true" />
                Ver cotización
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
              <Link href="/cliente" onClick={() => close(false)} className={secondaryClass}>
                <UserRound className="size-4" aria-hidden="true" />
                Ir a mi cuenta
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div>
              <DialogTitle className="font-display text-2xl font-bold text-primary">Solicitar cotización</DialogTitle>
              <DialogDescription className="mt-1.5 text-sm text-muted-foreground">
                {items.length} {items.length === 1 ? "producto" : "productos"}. Te enviamos el PDF a tu correo al
                momento{validityDays ? `, con precios vigentes por ${daysText(validityDays)}` : ""}.
              </DialogDescription>
            </div>

            {!account && !googleOff && GOOGLE_CLIENT_ID && (
              <>
                <div className="relative">
                  <GoogleButton clientId={GOOGLE_CLIENT_ID} onCredential={onGoogleCredential} onUnavailable={onGoogleUnavailable} />
                  {busy === "google" && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-white/80">
                      <Loader2 className="size-5 animate-spin text-primary" aria-label="Entrando con Google" />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />o llena tus datos<span className="h-px flex-1 bg-border" />
                </div>
              </>
            )}

            {account && (
              <p className="rounded-xl bg-mist px-4 py-3 text-sm text-foreground/80">
                Cotizas con tu cuenta <strong className="text-foreground">{account.email}</strong>.
              </p>
            )}

            <form onSubmit={onSubmit} noValidate className="space-y-3.5">
              <Field label="Nombre" error={errors.nombre}>
                <input
                  autoComplete="name"
                  value={form.nombre}
                  onChange={(e) => update("nombre", e.target.value)}
                  className={fieldClass}
                />
              </Field>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="WhatsApp" error={errors.whatsapp}>
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="10 dígitos"
                    value={form.whatsapp}
                    onChange={(e) => update("whatsapp", e.target.value)}
                    className={fieldClass}
                  />
                </Field>
                <Field label="Correo" error={errors.correo}>
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    readOnly={Boolean(account)}
                    value={account ? account.email : form.correo}
                    onChange={(e) => update("correo", e.target.value)}
                    className={fieldClass}
                  />
                  {!account && <EmailSuggestion email={form.correo} onAccept={(value) => update("correo", value)} />}
                </Field>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Empresa" optional error={errors.empresa}>
                  <input
                    autoComplete="organization"
                    value={form.empresa}
                    onChange={(e) => update("empresa", e.target.value)}
                    className={fieldClass}
                  />
                </Field>
                <Field label="Ciudad" optional error={errors.ciudad}>
                  <input
                    autoComplete="address-level2"
                    value={form.ciudad}
                    onChange={(e) => update("ciudad", e.target.value)}
                    className={fieldClass}
                  />
                </Field>
              </div>
              <Field label="Notas" optional error={errors.notas}>
                <textarea
                  rows={2}
                  value={form.notas}
                  onChange={(e) => update("notas", e.target.value)}
                  placeholder="Ej. entrega en Ecatepec, necesito factura"
                  className={cn(fieldClass, "h-auto py-2.5")}
                />
              </Field>

              {!account && (
                <Turnstile action="cotizar" onToken={onToken} onError={onCaptchaError} resetKey={resetKey} />
              )}

              {error && (
                <p role="alert" className="flex gap-2 rounded-xl bg-soft-orange px-4 py-3 text-sm text-accent-ink">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>
                    {error}
                    {captchaError && (
                      <>
                        {" "}
                        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                          Cotizar por WhatsApp
                        </a>
                      </>
                    )}
                  </span>
                </p>
              )}

              <button type="submit" disabled={busy !== null} className={primaryClass}>
                {busy === "send" ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <FileText className="size-4" aria-hidden="true" />}
                {busy === "send" ? "Generando tu cotización…" : "Enviar mi cotización"}
              </button>
            </form>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Al enviar aceptas el{" "}
              <Link href="/aviso-de-privacidad" className="font-semibold text-primary hover:underline">
                aviso de privacidad
              </Link>
              . Se crea tu cuenta para que veas tus cotizaciones. ¿Prefieres hablar con alguien?{" "}
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
                Cotiza por WhatsApp
              </a>
              .
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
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
