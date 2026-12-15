"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle, Check, Loader2 } from "lucide-react";

import { actionClass } from "@/components/client/ClientChrome";
import type { ClientCustomer } from "@/lib/client-panel";
import { normalizeMxPhone, quoteRequestSchema } from "@/lib/quote-request";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const accountSchema = quoteRequestSchema.pick({ nombre: true, whatsapp: true, empresa: true, ciudad: true });
type AccountData = { nombre: string; whatsapp: string; empresa: string; ciudad: string };
type Errors = Partial<Record<keyof AccountData, string>>;

const fieldClass =
  "mt-2 block h-11 w-full rounded-lg border border-input bg-white px-3 text-sm font-normal text-foreground transition-colors focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary/30 read-only:bg-mist read-only:text-muted-foreground";

/**
 * Datos de contacto (spec 004): se guardan en la base con `update_my_customer` y se copian a la cuenta,
 * para que el encabezado y el modal de cotizar los usen. El correo no se cambia aquí.
 */
export function AccountForm({ customer }: { customer: ClientCustomer }) {
  const router = useRouter();
  const [form, setForm] = useState<AccountData>({
    nombre: customer.name,
    whatsapp: customer.phone,
    empresa: customer.company,
    ciudad: customer.city,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  function update(field: keyof AccountData, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setStatus("idle");
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const parsed = accountSchema.safeParse(form);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof AccountData] ??= issue.message;
      setErrors(next);
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setStatus("saving");
    const data = parsed.data;
    const phone = normalizeMxPhone(data.whatsapp) ?? data.whatsapp;
    const { error: saveError } = await supabase.rpc("update_my_customer", {
      p_name: data.nombre,
      p_phone: phone,
      p_company: data.empresa || null,
      p_city: data.ciudad || null,
    });
    if (saveError) {
      setStatus("idle");
      // Los avisos de la base ya están escritos para el cliente (teléfono de otra persona, etc.).
      setError(saveError.message || "No pudimos guardar tus datos. Intenta de nuevo.");
      return;
    }
    // Copia en la cuenta: el encabezado cambia al momento (USER_UPDATED) y el modal de cotizar la usa.
    await supabase.auth.updateUser({
      data: { full_name: data.nombre, whatsapp: phone, company: data.empresa, city: data.ciudad },
    });
    setStatus("saved");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <h3 className="mb-4 font-display text-sm font-semibold text-primary">Datos de contacto</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre" error={errors.nombre}>
          <input autoComplete="name" value={form.nombre} onChange={(e) => update("nombre", e.target.value)} className={fieldClass} />
        </Field>
        <Field label="WhatsApp" error={errors.whatsapp} hint="10 dígitos">
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={form.whatsapp}
            onChange={(e) => update("whatsapp", e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Empresa" error={errors.empresa} hint="Opcional">
          <input autoComplete="organization" value={form.empresa} onChange={(e) => update("empresa", e.target.value)} className={fieldClass} />
        </Field>
        <Field label="Ciudad" error={errors.ciudad} hint="Opcional">
          <input autoComplete="address-level2" value={form.ciudad} onChange={(e) => update("ciudad", e.target.value)} className={fieldClass} />
        </Field>
        <Field label="Correo electrónico" hint="No se cambia aquí">
          <input type="email" readOnly value={customer.email} className={fieldClass} />
        </Field>
      </div>

      {error && (
        <p role="alert" className="mt-5 flex gap-2 rounded-xl bg-soft-orange px-4 py-3 text-sm text-accent-ink">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status === "saving"} className={actionClass}>
          {status === "saving" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Guardar cambios
        </button>
        {status === "saved" && (
          <p role="status" className="flex items-center gap-2 text-sm text-primary">
            <Check className="size-4" aria-hidden="true" />
            Guardamos tus datos.
          </p>
        )}
      </div>
    </form>
  );
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className={cn("block text-xs font-semibold text-primary")}>
      <span className="flex items-baseline justify-between gap-2">
        {label}
        {hint && <span className="font-normal text-muted-foreground">{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs font-semibold text-accent-ink">{error}</span>}
    </label>
  );
}
