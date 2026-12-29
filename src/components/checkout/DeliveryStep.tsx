"use client";

import { useRouter } from "next/navigation";
import { Building2, Loader2, MapPin, Store, Truck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { actionClass, outlineClass } from "@/components/client/ClientChrome";
import { cardClass, ErrorNote, Field, fieldClass, StepTitle, errorMessage } from "@/components/checkout/shared";
import { track } from "@/lib/analytics";
import { money } from "@/lib/catalog";
import {
  addressLine,
  freightServiceName,
  type CheckoutData,
  type FreightService,
  type Fulfillment,
} from "@/lib/checkout";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export type PickupInfo = { address: string; hours: string[]; mapsUrl: string };

const methodIcon: Record<Fulfillment, typeof Store> = { PICKUP: Store, DELIVERY: MapPin, FREIGHT_COLLECT: Truck };

type Coverage = "idle" | "checking" | "YES" | "NO" | "UNKNOWN" | "ERROR";

type Form = {
  fulfillment: Fulfillment | null;
  freightService: FreightService | null;
  pickupName: string;
  recipientName: string;
  recipientPhone: string;
  street: string;
  postalCode: string;
  municipality: string;
  state: string;
  references: string;
  contactEmail: string;
};

function initialForm(data: CheckoutData): Form {
  const c = data.checkout;
  const a = c?.address;
  const methods = data.options.methods;
  return {
    fulfillment: c?.fulfillment ?? (methods.length === 1 ? methods[0].code : null),
    freightService: c?.freightService ?? null,
    pickupName: c?.pickupName || data.quote.contactName,
    recipientName: a?.recipientName || data.quote.contactName,
    recipientPhone: a?.recipientPhone ?? "",
    street: a?.street ?? "",
    postalCode: a?.postalCode ?? "",
    municipality: a?.municipality ?? "",
    state: a?.state ?? "",
    references: a?.references ?? "",
    contactEmail: "",
  };
}

/** Paso 2 del checkout: cómo recibe el pedido. Guarda con `checkout_save_fulfillment`. */
export function DeliveryStep({
  code,
  data,
  pickup,
  editing,
  locked,
  onEdit,
  onSaved,
}: {
  code: string;
  data: CheckoutData;
  pickup: PickupInfo;
  editing: boolean;
  /** En revisión: la entrega ya no se cambia. */
  locked: boolean;
  onEdit: () => void;
  onSaved: () => void;
}) {
  const saved = data.checkout;
  return (
    <section className={cardClass} aria-labelledby="paso-entrega">
      <div className="flex flex-wrap items-center justify-between gap-3" id="paso-entrega">
        <StepTitle number={1} title="¿Cómo recibes tu pedido?" done={Boolean(saved) && !editing} />
        {saved && !editing && !locked && (
          <button type="button" onClick={onEdit} className={outlineClass}>
            Cambiar
          </button>
        )}
      </div>
      {saved && !editing ? (
        <DeliverySummary data={data} pickup={pickup} />
      ) : (
        <DeliveryForm code={code} data={data} pickup={pickup} onSaved={onSaved} />
      )}
    </section>
  );
}

function DeliverySummary({ data, pickup }: { data: CheckoutData; pickup: PickupInfo }) {
  const c = data.checkout!;
  const method = data.options.methods.find((m) => m.code === c.fulfillment);
  return (
    <div className="mt-4 space-y-1 text-sm">
      <p className="font-semibold text-foreground">
        {method?.name ?? c.fulfillment}
        {c.freightService && ` · ${freightServiceName[c.freightService]}`}
      </p>
      {c.fulfillment === "PICKUP" ? (
        <>
          <p className="text-muted-foreground">Recoge: {c.pickupName}</p>
          <p className="text-muted-foreground">{pickup.address}</p>
        </>
      ) : (
        c.address && (
          <>
            <p className="text-muted-foreground">
              Recibe: {c.address.recipientName} · {c.address.recipientPhone}
            </p>
            <p className="text-muted-foreground">{addressLine(c.address)}</p>
            {c.address.references && <p className="text-muted-foreground">Referencias: {c.address.references}</p>}
          </>
        )
      )}
      {c.deliveryFee > 0 && (
        <p className="text-muted-foreground">Reparto: {money(c.deliveryFee + c.deliveryTax)} con IVA</p>
      )}
    </div>
  );
}

function DeliveryForm({
  code,
  data,
  pickup,
  onSaved,
}: {
  code: string;
  data: CheckoutData;
  pickup: PickupInfo;
  onSaved: () => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState<Form>(() => initialForm(data));
  const [coverage, setCoverage] = useState<Coverage>("idle");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { methods, deliveryFeeMode, deliveryFee, deliveryRadiusKm, sameDayEnabled, sameDayCutoff } = data.options;

  const update = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
  };

  const isDelivery = form.fulfillment === "DELIVERY";
  const needsAddress = form.fulfillment === "DELIVERY" || form.fulfillment === "FREIGHT_COLLECT";
  const streetRequired = isDelivery || form.freightService === "HOME";

  // Reparto propio: al tener 5 dígitos pregunta si llega a ese CP.
  const postalCode = form.postalCode;
  useEffect(() => {
    if (!isDelivery || !/^\d{5}$/.test(postalCode)) return;
    const supabase = createClient();
    if (!supabase) return;
    let active = true;
    const run = async () => {
      setCoverage("checking");
      const { data: result, error: fnError } = await supabase.functions.invoke<{ covers?: string }>(
        "geocode-postal-code",
        { body: { postal_code: postalCode, code } },
      );
      if (!active) return;
      const covers = result?.covers;
      setCoverage(fnError ? "ERROR" : covers === "YES" || covers === "NO" ? covers : "UNKNOWN");
    };
    void run();
    return () => {
      active = false;
    };
  }, [isDelivery, postalCode, code]);

  const shownCoverage: Coverage = isDelivery && /^\d{5}$/.test(postalCode) ? coverage : "idle";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.fulfillment) {
      setError("Elige cómo quieres recibir tu pedido.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("No pudimos conectar. Intenta de nuevo en un momento.");
      return;
    }
    setSaving(true);
    setError("");
    const blank = (value: string) => (value.trim() ? value.trim() : null);
    const { error: dbError } = await supabase.rpc("checkout_save_fulfillment", {
      p_code: code,
      p_fulfillment: form.fulfillment,
      p_freight_service: form.fulfillment === "FREIGHT_COLLECT" ? form.freightService : null,
      p_pickup_name: form.fulfillment === "PICKUP" ? blank(form.pickupName) : null,
      p_recipient_name: needsAddress ? blank(form.recipientName) : null,
      p_recipient_phone: needsAddress ? blank(form.recipientPhone) : null,
      p_street: needsAddress ? blank(form.street) : null,
      p_postal_code: needsAddress ? blank(form.postalCode) : null,
      p_municipality: needsAddress ? blank(form.municipality) : null,
      p_state: needsAddress ? blank(form.state) : null,
      p_references: needsAddress ? blank(form.references) : null,
      p_contact_email: blank(form.contactEmail),
    });
    setSaving(false);
    if (dbError) {
      setError(await errorMessage(dbError));
      return;
    }
    track("begin_checkout", { currency: "MXN", value: data.quote.total, fulfillment: form.fulfillment });
    onSaved();
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="mt-5 space-y-5" noValidate>
      <fieldset>
        <legend className="sr-only">Forma de entrega</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {methods.map((method) => {
            const Icon = methodIcon[method.code];
            const selected = form.fulfillment === method.code;
            return (
              <label
                key={method.code}
                className={cn(
                  "flex cursor-pointer flex-col gap-2 rounded-xl border p-4 text-sm transition-colors",
                  selected ? "border-primary bg-primary/5" : "border-border hover:bg-mist/60",
                )}
              >
                <input
                  type="radio"
                  name="fulfillment"
                  value={method.code}
                  checked={selected}
                  onChange={() => update("fulfillment", method.code)}
                  className="sr-only"
                />
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <span className="font-semibold text-primary">{method.name}</span>
                {method.description && <span className="text-xs text-muted-foreground">{method.description}</span>}
              </label>
            );
          })}
        </div>
      </fieldset>

      {isDelivery && (
        <p className="flex items-start gap-3 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-sm text-primary">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {deliveryRadiusKm
              ? `Solo para direcciones a no más de ${deliveryRadiusKm.toLocaleString("es-MX")} km de nuestra sucursal.`
              : "Solo para direcciones cerca de nuestra sucursal."}{" "}
            Al escribir tu código postal te decimos si llegamos.
          </span>
        </p>
      )}

      {form.fulfillment === "PICKUP" && (
        <div className="space-y-4">
          <div className="rounded-xl bg-mist/60 p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold text-primary">
              <Building2 className="size-4" aria-hidden="true" />
              {pickup.address}
            </p>
            <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
              {pickup.hours.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <a href={pickup.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-primary hover:underline">
              Ver en el mapa
            </a>
          </div>
          <Field label="¿Quién recoge?">
            <input autoComplete="name" value={form.pickupName} onChange={(e) => update("pickupName", e.target.value)} className={fieldClass} />
          </Field>
        </div>
      )}

      {form.fulfillment === "FREIGHT_COLLECT" && (
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold text-primary">¿Dónde lo recibes?</legend>
          {(["OCURRE", "HOME"] as const).map((service) => (
            <label key={service} className="flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
              <input
                type="radio"
                name="freight_service"
                checked={form.freightService === service}
                onChange={() => update("freightService", service)}
                className="accent-[var(--color-primary)]"
              />
              {freightServiceName[service]}
            </label>
          ))}
          <p className="text-xs text-muted-foreground">
            Enviamos con Tres Guerras. El flete no se cobra aquí: lo pagas a la fletera al recibir. Si quieres saber cuánto
            cuesta antes de pagar, pídelo en el siguiente paso.
          </p>
        </fieldset>
      )}

      {needsAddress && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="¿Quién recibe?">
            <input autoComplete="name" value={form.recipientName} onChange={(e) => update("recipientName", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Teléfono de quien recibe" hint="10 dígitos">
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={form.recipientPhone}
              onChange={(e) => update("recipientPhone", e.target.value.replace(/\D/g, "").slice(0, 10))}
              className={fieldClass}
            />
          </Field>
          <Field label="Código postal">
            <input
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={5}
              value={form.postalCode}
              onChange={(e) => update("postalCode", e.target.value.replace(/\D/g, "").slice(0, 5))}
              className={fieldClass}
            />
          </Field>
          <Field label="Calle, número y colonia" hint={streetRequired ? undefined : "Opcional"}>
            <input autoComplete="street-address" value={form.street} onChange={(e) => update("street", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Municipio o alcaldía">
            <input autoComplete="address-level2" value={form.municipality} onChange={(e) => update("municipality", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Estado">
            <input autoComplete="address-level1" value={form.state} onChange={(e) => update("state", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Referencias" hint="Opcional" className="sm:col-span-2">
            <input value={form.references} onChange={(e) => update("references", e.target.value)} placeholder="Entre calles, color del portón, horario para recibir…" className={fieldClass} />
          </Field>
          {isDelivery && <CoverageNote coverage={shownCoverage} />}
          {isDelivery && (
            <p className="text-xs text-muted-foreground sm:col-span-2">
              {deliveryFeeMode === "FIXED" ? `Reparto: ${money(deliveryFee)} más IVA.` : "Reparto sin costo."}
              {sameDayEnabled && sameDayCutoff && ` Si confirmamos tu pago antes de las ${sameDayCutoff}, sale el mismo día.`}
            </p>
          )}
        </div>
      )}

      {form.fulfillment && (
        <Field label="Correo para ver tu pedido en tu cuenta" hint="Opcional">
          <input
            type="email"
            autoComplete="email"
            value={form.contactEmail}
            onChange={(e) => update("contactEmail", e.target.value)}
            placeholder="tu@correo.com"
            className={fieldClass}
          />
          <span className="mt-1 block font-normal text-muted-foreground">
            Con este correo entras a Mi VALMARTI para seguir tu pedido y su envío.
          </span>
        </Field>
      )}

      {error && <ErrorNote>{error}</ErrorNote>}

      <button type="submit" disabled={saving || !form.fulfillment || shownCoverage === "NO"} className={actionClass}>
        {saving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Continuar al pago
      </button>
    </form>
  );
}

function CoverageNote({ coverage }: { coverage: Coverage }) {
  if (coverage === "idle") return null;
  const text: Record<Exclude<Coverage, "idle">, string> = {
    checking: "Revisando si nuestro reparto llega a ese código postal…",
    YES: "Nuestro reparto llega a ese código postal.",
    NO: "Nuestro reparto no llega a ese código postal. Puedes elegir fletera o recoger en sucursal.",
    UNKNOWN: "No pudimos ubicar ese código postal. Revisa que esté bien escrito.",
    ERROR: "No pudimos revisar el código postal. Intenta de nuevo en un momento.",
  };
  return (
    <p
      role="status"
      className={cn(
        "rounded-lg px-3 py-2 text-xs sm:col-span-2",
        coverage === "YES" ? "bg-primary/10 text-primary" : coverage === "checking" ? "bg-mist text-muted-foreground" : "bg-soft-orange text-accent-ink",
      )}
    >
      {text[coverage]}
    </p>
  );
}
