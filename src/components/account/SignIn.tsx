"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, FileText, Loader2, Mail, RotateCcw, ShieldCheck } from "lucide-react";

import { Isotipo } from "@/components/brand/Isotipo";
import { normalizeCode, normalizeEmail, safeNext } from "@/lib/account";
import { createClient } from "@/lib/supabase/client";
import { publicSupabaseEnv } from "@/lib/supabase/env";
import { cn } from "@/lib/utils";

import { EmailSuggestion } from "./EmailSuggestion";
import { GoogleButton } from "./GoogleButton";
import { SpamTip } from "./SpamTip";
import { Turnstile } from "./Turnstile";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

const primaryClass =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 font-display text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
const fieldClass =
  "h-12 w-full rounded-xl border border-border bg-white px-4 text-base text-foreground transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary/30";

const notices: Record<string, string> = {
  enlace: "Ese enlace ya no es válido o ya se usó. Pide un código nuevo.",
  google: "No se pudo entrar con Google. Intenta de nuevo o usa tu correo.",
};

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

type Step = { kind: "email" } | { kind: "code"; email: string; minutes: number };

async function requestCode(email: string, token: string, next: string) {
  const env = publicSupabaseEnv();
  if (!env) return { ok: false, error: "La página no está configurada para entrar. Escríbenos por WhatsApp." };
  try {
    const response = await fetch(`${env.url}/functions/v1/access-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: env.key },
      body: JSON.stringify({ email, token, next }),
    });
    const body = (await response.json().catch(() => ({}))) as { error?: string; minutos?: number };
    if (!response.ok) return { ok: false, error: body.error ?? "No pudimos enviar el código. Intenta de nuevo." };
    return { ok: true, minutes: body.minutos ?? 10 };
  } catch {
    return { ok: false, error: "No hay conexión. Revisa tu internet e intenta de nuevo." };
  }
}

/**
 * Formulario de acceso (Google o código por correo). Lo usan la página /cliente/entrar y el modal del carrito.
 * Con `onSignedIn`, al entrar se queda en la página; sin él, va a `next`.
 */
export function SignInForm({
  next,
  initialEmail = "",
  notice,
  onSignedIn,
}: {
  next: string;
  initialEmail?: string;
  notice?: string;
  onSignedIn?: () => void;
}) {
  const router = useRouter();

  const [step, setStep] = useState<Step>({ kind: "email" });
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState<"code" | "verify" | "google" | null>(null);
  const [error, setError] = useState<string | null>(notice ?? null);
  const [canResend, setCanResend] = useState(false);
  // Si el botón directo de Google no carga, queda el de redirección de Supabase.
  const [googleFallback, setGoogleFallback] = useState(!GOOGLE_CLIENT_ID);

  // Next guarda la página al navegar (Activity): sin esto, al cerrar sesión y volver
  // aparecería el código anterior. Se limpia al entrar.
  function resetForm() {
    setStep({ kind: "email" });
    setEmail("");
    setCode("");
    setError(null);
    setBusy(null);
    setCanResend(false);
    setResetKey((k) => k + 1);
  }

  // La sesión ya está en las cookies: el servidor la lee al pedir la siguiente página.
  function finish() {
    resetForm();
    if (onSignedIn) {
      onSignedIn();
      return;
    }
    router.replace(next);
    router.refresh();
  }

  const onToken = useCallback((value: string | null) => setToken(value), []);
  const captchaReady = Boolean(token) || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  async function sendCode(target: string) {
    setError(null);
    if (!token) {
      setError("Estamos comprobando que no eres un robot. Espera un segundo e intenta de nuevo.");
      return;
    }
    setBusy("code");
    const result = await requestCode(target, token, next);
    setResetKey((k) => k + 1); // El token de Turnstile sirve una sola vez.
    setBusy(null);
    if (!result.ok) {
      setError(result.error ?? null);
      return;
    }
    setCode("");
    setCanResend(false);
    window.setTimeout(() => setCanResend(true), 30_000);
    setStep({ kind: "code", email: target, minutes: result.minutes ?? 10 });
  }

  async function onEmail(event: FormEvent) {
    event.preventDefault();
    const clean = normalizeEmail(email);
    if (!clean) {
      setError("Escribe un correo válido.");
      return;
    }
    await sendCode(clean);
  }

  async function onCode(event: FormEvent) {
    event.preventDefault();
    if (step.kind !== "code") return;
    const clean = normalizeCode(code);
    if (!clean) {
      setError("Escribe el código completo que te llegó por correo.");
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setError(null);
    setBusy("verify");
    const { error: verifyError } = await supabase.auth.verifyOtp({ email: step.email, token: clean, type: "email" });
    if (verifyError) {
      setBusy(null);
      setError("El código no es correcto o ya venció. Revísalo o pide uno nuevo.");
      return;
    }
    finish();
  }

  // Botón directo de Google: el token llega a la página y Supabase lo valida. Sin redirecciones.
  const onGoogleCredential = useCallback(
    async (credential: string, nonce: string) => {
      const supabase = createClient();
      if (!supabase) {
        setError("La página no está configurada para entrar. Escríbenos por WhatsApp.");
        return;
      }
      setError(null);
      setBusy("google");
      const { error: idError } = await supabase.auth.signInWithIdToken({ provider: "google", token: credential, nonce });
      if (idError) {
        setBusy(null);
        setError(notices.google);
        return;
      }
      finish();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [next, onSignedIn],
  );
  const onGoogleUnavailable = useCallback(() => setGoogleFallback(true), []);

  /** Respaldo: redirección de Supabase, si el script de Google no carga. */
  async function onGoogle() {
    const supabase = createClient();
    if (!supabase) {
      setError("La página no está configurada para entrar. Escríbenos por WhatsApp.");
      return;
    }
    setError(null);
    setBusy("google");
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (oauthError) {
      setBusy(null);
      setError(notices.google);
    }
  }

  return (
    <>
      {step.kind === "email" ? (
        <>
          <h2 className="font-display text-2xl font-bold text-primary">Entra a tu cuenta</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Si es tu primera vez, la cuenta se crea sola. No necesitas contraseña.
          </p>

          {!googleFallback && GOOGLE_CLIENT_ID ? (
            <div className="relative mt-6">
              <GoogleButton
                clientId={GOOGLE_CLIENT_ID}
                onCredential={onGoogleCredential}
                onUnavailable={onGoogleUnavailable}
              />
              {busy === "google" && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-white/80">
                  <Loader2 className="size-5 animate-spin text-primary" aria-label="Entrando con Google" />
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onGoogle}
              disabled={busy !== null}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-border bg-white px-6 font-display text-sm font-semibold text-foreground transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
            >
              {busy === "google" ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <GoogleIcon className="size-5" />}
              Continuar con Google
            </button>
          )}

          <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" />o con tu correo<span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={onEmail} noValidate className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-foreground">Correo electrónico</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tucorreo@ejemplo.com"
                className={fieldClass}
              />
              <EmailSuggestion email={email} onAccept={setEmail} />
            </label>
            <Turnstile action="acceso" onToken={onToken} resetKey={resetKey} />
            <button type="submit" disabled={busy !== null || !captchaReady} className={primaryClass}>
              {busy === "code" ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Mail className="size-5" aria-hidden="true" />}
              Enviarme el código
            </button>
          </form>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              setStep({ kind: "email" });
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Usar otro correo
          </button>
          <h2 className="mt-4 font-display text-2xl font-bold text-primary">Revisa tu correo</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Enviamos un código a <strong className="text-foreground">{step.email}</strong>. Vence en {step.minutes}{" "}
            minutos. También puedes entrar con el botón del correo.
          </p>
          <SpamTip className="mt-4" />

          <form onSubmit={onCode} noValidate className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-foreground">Código de acceso</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                maxLength={9}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^\d ]/g, ""))}
                placeholder="000000"
                className={cn(fieldClass, "text-center font-display text-2xl font-bold tracking-[0.4em]")}
              />
            </label>
            <button type="submit" disabled={busy !== null} className={primaryClass}>
              {busy === "verify" && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
              Entrar
            </button>
          </form>

          <div className="mt-5 text-center text-sm text-muted-foreground">
            ¿Tampoco está en spam?{" "}
            <button
              type="button"
              disabled={busy !== null || !canResend || !captchaReady}
              onClick={() => sendCode(step.email)}
              className="font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline"
            >
              Pide otro código
            </button>
            .
          </div>
          <Turnstile action="acceso" onToken={onToken} resetKey={resetKey} />
        </>
      )}

      {error && (
        <p role="alert" className="mt-5 flex gap-2 rounded-xl bg-soft-orange px-4 py-3 text-sm text-accent-ink">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      <p className="mt-6 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">
        Al entrar aceptas el{" "}
        <Link href="/aviso-de-privacidad" className="font-semibold text-primary hover:underline">
          aviso de privacidad
        </Link>
        . Protegemos este formulario con Cloudflare Turnstile.
      </p>
    </>
  );
}

/** Página /cliente/entrar: el porqué de la cuenta y el formulario. */
export function SignIn() {
  const params = useSearchParams();
  return (
    <main className="bg-mist">
      <div className="mx-auto grid min-h-[calc(100vh-10rem)] w-full max-w-5xl items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_440px] lg:py-20">
        {/* Por qué tener cuenta */}
        <section className="hidden lg:block">
          <Isotipo className="size-14 text-accent" />
          <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-primary">
            Tu cuenta VALMARTI,
            <br />
            sin contraseñas.
          </h1>
          <ul className="mt-8 space-y-4 text-base text-foreground/80">
            <li className="flex gap-3">
              <FileText className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              Consulta tus cotizaciones y descarga el PDF cuando lo necesites.
            </li>
            <li className="flex gap-3">
              <RotateCcw className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              Vuelve a cotizar tus productos de siempre en un clic.
            </li>
            <li className="flex gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              Entras con Google o con un código que te mandamos al correo.
            </li>
          </ul>
        </section>

        {/* Tarjeta de acceso */}
        <section className="w-full rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-8">
          <SignInForm
            next={safeNext(params.get("next"))}
            initialEmail={params.get("correo") ?? ""}
            notice={notices[params.get("aviso") ?? ""]}
          />
        </section>
      </div>
    </main>
  );
}
