"use client";

import { AlertCircle, Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Piezas comunes del checkout (spec 019). */

export const fieldClass =
  "mt-2 block h-11 w-full rounded-lg border border-input bg-white px-3 text-sm font-normal text-foreground transition-colors focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary/30 disabled:bg-mist disabled:text-muted-foreground";

export const cardClass = "rounded-2xl border border-border bg-background p-6";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block text-xs font-semibold text-primary", className)}>
      <span className="flex items-baseline justify-between gap-2">
        {label}
        {hint && <span className="font-normal text-muted-foreground">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="flex gap-2 rounded-xl bg-soft-orange px-4 py-3 text-sm text-accent-ink">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

export function StepTitle({ number, title, done }: { number: number; title: string; done?: boolean }) {
  return (
    <h2 className="flex items-center gap-3 font-display text-lg font-semibold text-primary">
      <span
        className={cn(
          "flex size-7 items-center justify-center rounded-full text-xs",
          done ? "bg-primary text-white" : "bg-mist text-primary",
        )}
      >
        {done ? <Check className="size-4" aria-hidden="true" /> : number}
      </span>
      {title}
    </h2>
  );
}

export function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sin permiso de portapapeles: el dato sigue a la vista para copiarlo a mano.
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="break-all font-mono text-sm font-semibold text-foreground">{value}</dd>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copiar ${label.toLowerCase()}`}
        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-input px-3 text-xs font-semibold text-primary hover:bg-mist"
      >
        {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
        {copied ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}

/** Mensaje de error de una Edge Function (`{ error }`) o de una llamada a la base. */
export async function errorMessage(error: unknown, fallback = "No pudimos conectar. Intenta de nuevo en un momento.") {
  const context = (error as { context?: unknown } | null)?.context;
  if (context instanceof Response) {
    try {
      const body = (await context.json()) as { error?: unknown };
      if (typeof body.error === "string" && body.error) return body.error;
    } catch {
      // Respuesta sin JSON: se usa el mensaje genérico.
    }
    return fallback;
  }
  const message = (error as { message?: unknown } | null)?.message;
  return typeof message === "string" && message && !/fetch|network/i.test(message) ? message : fallback;
}

/** "2026-12-29T10:30" en la hora de la Ciudad de México, para un `<input type="datetime-local">`. */
export function localDateTimeValue(date: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Mexico_City",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}
