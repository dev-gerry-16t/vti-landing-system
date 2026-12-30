"use client";

import { useRouter } from "next/navigation";
import { Building2, Loader2, PackageCheck, Store, Tag, Truck } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { actionClass, outlineClass } from "@/components/client/ClientChrome";
import { AddressFinder } from "@/components/checkout/AddressFinder";
import { cardClass, ErrorNote, Field, fieldClass, StepTitle, errorMessage } from "@/components/checkout/shared";
import { track } from "@/lib/analytics";
import { money } from "@/lib/catalog";
import {
  addressLine,
  freightServiceName,
  maskEmail,
  packagesLine,
  parseShippingOptions,
  type CheckoutData,
  type FreightService,
  type Fulfillment,
  type LocationSource,
  type ShippingOptions,
} from "@/lib/checkout";
import type { LatLngLiteral, PlaceAddress } from "@/lib/google-maps";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export type PickupInfo = { address: string; hours: string[]; mapsUrl: string };

type Mode = "PICKUP" | "SHIP";
type ShipFulfillment = Exclude<Fulfillment, "PICKUP">;

const shipMethods: Fulfillment[] = ["DELIVERY", "FREIGHT_COLLECT", "CUSTOMER_LABEL"];

const labelNotice = "Después de pagar subes tu guía en Mis pedidos. Revisa que tu paquetería acepte estos productos.";

type Shipping =
  | { status: "loading" }
  | { status: "ready"; data: ShippingOptions }
  | { status: "error"; message: string };

type Form = {
  mode: Mode | null;
  choice: ShipFulfillment | null;
  carrierCode: string;
  freightService: FreightService | null;
  pickupName: string;
  recipientName: string;
  recipientPhone: string;
  street: string;
  postalCode: string;
  municipality: string;
  state: string;
  references: string;
  position: LatLngLiteral | null;
  locationSource: LocationSource | null;
  contactEmail: string;
};

function initialForm(data: CheckoutData, canPickup: boolean, canShip: boolean): Form {
  const c = data.checkout;
  const a = c?.address;
  const saved = c?.fulfillment;
  const position = a?.latitude != null && a?.longitude != null ? { lat: a.latitude, lng: a.longitude } : null;
  return {
    mode: saved ? (saved === "PICKUP" ? "PICKUP" : "SHIP") : canPickup && !canShip ? "PICKUP" : canShip && !canPickup ? "SHIP" : null,
    choice: saved && saved !== "PICKUP" ? saved : null,
    carrierCode: c?.carrierCode ?? "",
    freightService: c?.freightService ?? null,
    pickupName: c?.pickupName || data.quote.contactName,
    recipientName: a?.recipientName || data.quote.contactName,
    recipientPhone: a?.recipientPhone ?? "",
    street: a?.street ?? "",
    postalCode: a?.postalCode ?? "",
    municipality: a?.municipality ?? "",
    state: a?.state ?? "",
    references: a?.references ?? "",
    // Un punto ya guardado es uno que el cliente aceptó en el mapa.
    position,
    locationSource: position ? "PIN" : null,
    contactEmail: "",
  };
}

/** Paso 1 del checkout: recoger o envío. Guarda con `checkout_save_fulfillment`. */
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
  let title = method?.name ?? c.fulfillment;
  if (c.fulfillment === "DELIVERY") title = "Te lo llevamos";
  if (c.fulfillment === "FREIGHT_COLLECT") {
    title = [c.carrierName || "Fletera", c.freightService && freightServiceName[c.freightService]].filter(Boolean).join(" · ");
  }
  return (
    <div className="mt-4 space-y-1 text-sm">
      <p className="font-semibold text-foreground">{title}</p>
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
      {c.fulfillment === "DELIVERY" && (
        <p className="text-muted-foreground">
          {c.deliveryFee > 0 ? `Envío: ${money(c.deliveryFee + c.deliveryTax)} con IVA` : "Envío gratis"}
          {c.leadDays != null && ` · sale en al menos ${c.leadDays} días`}
        </p>
      )}
      {c.fulfillment === "FREIGHT_COLLECT" && <p className="text-muted-foreground">El flete lo pagas a la fletera al recibir.</p>}
      {c.fulfillment === "CUSTOMER_LABEL" && (
        <>
          {c.packages && <p className="text-muted-foreground">{packagesLine(c.packages)}</p>}
          <p className="text-muted-foreground">{labelNotice}</p>
        </>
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
  const { methods, sameDayEnabled, sameDayCutoff } = data.options;
  const pickupMethod = methods.find((m) => m.code === "PICKUP");
  const canShip = methods.some((m) => shipMethods.includes(m.code));
  const [form, setForm] = useState<Form>(() => initialForm(data, Boolean(pickupMethod), canShip));
  const [shipping, setShipping] = useState<Shipping>({ status: "loading" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
  };

  const isShip = form.mode === "SHIP";
  const { postalCode, state, municipality, position, locationSource } = form;
  const addressReady = isShip && /^\d{5}$/.test(postalCode) && state.trim() !== "" && municipality.trim() !== "";

  // Con CP, estado y municipio (y el punto, si lo hay) la base dice la zona y las opciones.
  useEffect(() => {
    if (!addressReady) return;
    const supabase = createClient();
    if (!supabase) return;
    let current = true;
    const timer = window.setTimeout(async () => {
      setShipping({ status: "loading" });
      const ask = () =>
        supabase.rpc("checkout_shipping_options", {
          p_code: code,
          p_postal_code: postalCode,
          p_state: state.trim(),
          p_municipality: municipality.trim(),
          p_latitude: position?.lat ?? null,
          p_longitude: position?.lng ?? null,
          p_location_source: position ? locationSource : null,
        });
      let result = await ask();
      let parsed = result.error ? null : parseShippingOptions(result.data);
      // CP nuevo: primero sus coordenadas, luego otra vez la pregunta.
      if (parsed?.needsGeocode) {
        await supabase.functions.invoke("geocode-postal-code", { body: { postal_code: postalCode, code } });
        if (!current) return;
        result = await ask();
        parsed = result.error ? null : parseShippingOptions(result.data);
      }
      if (!current) return;
      if (result.error || !parsed) {
        setShipping({
          status: "error",
          message: result.error ? await errorMessage(result.error) : "No pudimos revisar tu dirección. Intenta de nuevo.",
        });
        return;
      }
      setShipping({ status: "ready", data: parsed });
    }, 450);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [addressReady, code, postalCode, state, municipality, position, locationSource]);

  const offered = addressReady && shipping.status === "ready" ? shipping.data.options : [];
  const choice: ShipFulfillment | null =
    form.choice && offered.some((o) => o.fulfillment === form.choice)
      ? form.choice
      : offered.length === 1
        ? offered[0].fulfillment
        : null;
  const freight = offered.find((o) => o.fulfillment === "FREIGHT_COLLECT");
  const carriers = freight?.fulfillment === "FREIGHT_COLLECT" ? freight.carriers : [];
  const carrier = carriers.find((c) => c.code === form.carrierCode) ?? (carriers.length === 1 ? carriers[0] : undefined);
  const freightService =
    carrier && form.freightService && carrier.services.includes(form.freightService)
      ? form.freightService
      : carrier?.services.length === 1
        ? carrier.services[0]
        : null;
  const streetRequired = choice === "DELIVERY" || (choice === "FREIGHT_COLLECT" && freightService === "HOME");

  const onPlace = useCallback((address: PlaceAddress, point: LatLngLiteral | null) => {
    setForm((f) => ({
      ...f,
      street: address.street || f.street,
      postalCode: address.postalCode || f.postalCode,
      municipality: address.municipality || f.municipality,
      state: address.state || f.state,
      position: point,
      locationSource: point ? "PLACES" : null,
    }));
    setError("");
  }, []);

  // Pin puesto o movido en el mapa: se pide la dirección de ese punto. Un ajuste fino (menos de 50 m) de una
  // dirección buscada conserva lo que eligió el cliente.
  const formRef = useRef(form);
  useEffect(() => {
    formRef.current = form;
  }, [form]);
  const pinRequest = useRef(0);
  const [locating, setLocating] = useState(false);
  const onPin = useCallback(
    async (point: LatLngLiteral) => {
      const before = formRef.current;
      setForm((f) => ({ ...f, position: point, locationSource: "PIN" }));
      setError("");
      if (before.locationSource === "PLACES" && before.position && metersBetween(before.position, point) < 50) return;
      const supabase = createClient();
      if (!supabase) return;
      const request = ++pinRequest.current;
      setLocating(true);
      const { data: found } = await supabase.functions.invoke<{
        found?: boolean;
        street?: string;
        postal_code?: string;
        municipality?: string;
        state?: string;
      }>("geocode-postal-code", { body: { code, lat: point.lat, lng: point.lng } });
      if (request !== pinRequest.current) return;
      setLocating(false);
      if (!found?.found) return;
      setForm((f) => ({
        ...f,
        street: found.street || f.street,
        postalCode: /^\d{5}$/.test(found.postal_code ?? "") ? found.postal_code! : f.postalCode,
        municipality: found.municipality || f.municipality,
        state: found.state || f.state,
      }));
    },
    [code],
  );

  const fulfillment: Fulfillment | null = form.mode === "PICKUP" ? "PICKUP" : choice;
  const ready =
    fulfillment === "PICKUP" ||
    (fulfillment !== null && (fulfillment !== "FREIGHT_COLLECT" || (Boolean(carrier) && freightService !== null)));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.mode) {
      setError("Elige cómo quieres recibir tu pedido.");
      return;
    }
    if (!ready || !fulfillment) {
      setError(addressReady ? "Elige cómo te llega tu pedido." : "Escribe tu dirección completa.");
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
    const withPoint = isShip && form.position && form.locationSource;
    const { error: dbError } = await supabase.rpc("checkout_save_fulfillment", {
      p_code: code,
      p_fulfillment: fulfillment,
      p_freight_service: fulfillment === "FREIGHT_COLLECT" ? freightService : null,
      p_carrier_code: fulfillment === "FREIGHT_COLLECT" ? (carrier?.code ?? null) : null,
      p_pickup_name: fulfillment === "PICKUP" ? blank(form.pickupName) : null,
      p_recipient_name: isShip ? blank(form.recipientName) : null,
      p_recipient_phone: isShip ? blank(form.recipientPhone) : null,
      p_street: isShip ? blank(form.street) : null,
      p_postal_code: isShip ? blank(form.postalCode) : null,
      p_municipality: isShip ? blank(form.municipality) : null,
      p_state: isShip ? blank(form.state) : null,
      p_references: isShip ? blank(form.references) : null,
      p_latitude: withPoint ? form.position!.lat : null,
      p_longitude: withPoint ? form.position!.lng : null,
      p_location_source: withPoint ? form.locationSource : null,
      p_contact_email: blank(form.contactEmail),
    });
    setSaving(false);
    if (dbError) {
      setError(await errorMessage(dbError));
      return;
    }
    track("begin_checkout", { currency: "MXN", value: data.quote.total, fulfillment });
    onSaved();
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="mt-5 space-y-5" noValidate>
      <fieldset>
        <legend className="sr-only">Forma de entrega</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {pickupMethod && (
            <ModeCard
              icon={Store}
              title={pickupMethod.name}
              description={pickupMethod.description}
              selected={form.mode === "PICKUP"}
              onSelect={() => update("mode", "PICKUP")}
            />
          )}
          {canShip && (
            <ModeCard
              icon={Truck}
              title="Envío"
              description="Escribe tu dirección y te decimos cómo te llega."
              selected={form.mode === "SHIP"}
              onSelect={() => update("mode", "SHIP")}
            />
          )}
        </div>
      </fieldset>

      {form.mode === "PICKUP" && (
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

      {isShip && (
        <div className="grid gap-4 sm:grid-cols-2">
          <AddressFinder position={form.position} onPlace={onPlace} onPin={(point) => void onPin(point)} />
          {locating && (
            <p role="status" className="flex items-center gap-2 text-xs text-muted-foreground sm:col-span-2">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Buscando la dirección de ese punto…
            </p>
          )}
          <Field label="Calle, número y colonia" hint={streetRequired ? undefined : "Opcional"} className="sm:col-span-2">
            <input autoComplete="street-address" value={form.street} onChange={(e) => update("street", e.target.value)} className={fieldClass} />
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
          <Field label="Municipio o alcaldía">
            <input autoComplete="address-level2" value={form.municipality} onChange={(e) => update("municipality", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Estado">
            <input autoComplete="address-level1" value={form.state} onChange={(e) => update("state", e.target.value)} className={fieldClass} />
          </Field>
          <Field label="Referencias" hint="Opcional">
            <input value={form.references} onChange={(e) => update("references", e.target.value)} placeholder="Entre calles, color del portón…" className={fieldClass} />
          </Field>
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
        </div>
      )}

      {isShip && (
        <ShippingChoices
          addressReady={addressReady}
          shipping={shipping}
          choice={choice}
          carrierCode={carrier?.code ?? ""}
          freightService={freightService}
          sameDay={sameDayEnabled && sameDayCutoff ? sameDayCutoff : ""}
          onChoice={(value) => update("choice", value)}
          onCarrier={(carrierCode, service) => {
            setForm((f) => ({ ...f, choice: "FREIGHT_COLLECT", carrierCode, freightService: service ?? f.freightService }));
            setError("");
          }}
        />
      )}

      {form.mode && data.quote.accountEmail && <AccountEmail masked={data.quote.accountEmail} />}

      {form.mode && !data.quote.accountEmail && (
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

      <button type="submit" disabled={saving || !ready} className={actionClass}>
        {saving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Continuar al pago
      </button>
    </form>
  );
}

/**
 * La cotización ya es de una cuenta: no se pide correo. El link se comparte sin sesión, así que la base manda
 * el correo enmascarado; si quien abre es esa cuenta, se muestra completo.
 */
function AccountEmail({ masked }: { masked: string }) {
  const [email, setEmail] = useState(masked);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    let current = true;
    void supabase.auth.getUser().then(({ data }) => {
      const mine = data.user?.email ?? "";
      if (current && mine && maskEmail(mine) === masked) setEmail(mine.toLowerCase());
    });
    return () => {
      current = false;
    };
  }, [masked]);

  return (
    <div className="text-xs">
      <p className="font-semibold text-primary">Tu cuenta</p>
      <p className="mt-1.5 rounded-lg border border-border bg-mist/60 px-3 py-2.5 text-sm text-foreground">{email}</p>
      <p className="mt-1 text-muted-foreground">Sigue tu pedido y su envío en Mi VALMARTI con esta cuenta.</p>
    </div>
  );
}

function ModeCard({
  icon: Icon,
  title,
  description,
  selected,
  onSelect,
}: {
  icon: typeof Store;
  title: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col gap-2 rounded-xl border p-4 text-sm transition-colors",
        selected ? "border-primary bg-primary/5" : "border-border hover:bg-mist/60",
      )}
    >
      <input type="radio" name="mode" checked={selected} onChange={onSelect} className="sr-only" />
      <Icon className="size-5 text-primary" aria-hidden="true" />
      <span className="font-semibold text-primary">{title}</span>
      {description && <span className="text-xs text-muted-foreground">{description}</span>}
    </label>
  );
}

/** Distancia aproximada en metros entre dos puntos cercanos. */
function metersBetween(a: LatLngLiteral, b: LatLngLiteral) {
  const dLat = (b.lat - a.lat) * 111_320;
  const dLng = (b.lng - a.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(dLat, dLng);
}

const zoneText = (data: ShippingOptions) => {
  if (data.zone === "LOCAL") {
    return data.distanceKm != null
      ? `Tu dirección está a ${data.distanceKm.toLocaleString("es-MX")} km de nuestra sucursal.`
      : "Tu dirección está cerca de nuestra sucursal.";
  }
  if (data.zone === "METRO") return "Tu dirección está en el área metropolitana.";
  return "Tu dirección está fuera del área metropolitana: te lo mandamos por fletera o con tu guía.";
};

function ShippingChoices({
  addressReady,
  shipping,
  choice,
  carrierCode,
  freightService,
  sameDay,
  onChoice,
  onCarrier,
}: {
  addressReady: boolean;
  shipping: Shipping;
  choice: ShipFulfillment | null;
  carrierCode: string;
  freightService: FreightService | null;
  sameDay: string;
  onChoice: (value: ShipFulfillment) => void;
  onCarrier: (carrierCode: string, service?: FreightService) => void;
}) {
  if (!addressReady) {
    return (
      <p className="rounded-lg bg-mist px-3 py-2 text-xs text-muted-foreground">
        Con tu código postal, municipio y estado te decimos cómo te llega.
      </p>
    );
  }
  if (shipping.status === "loading") {
    return (
      <p role="status" className="flex items-center gap-2 rounded-lg bg-mist px-3 py-2 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        Revisando cómo te llega…
      </p>
    );
  }
  if (shipping.status === "error") {
    return <ErrorNote>{shipping.message}</ErrorNote>;
  }
  const { data } = shipping;
  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-semibold text-primary">¿Cómo te llega?</legend>
      <p role="status" className="text-xs text-muted-foreground">
        {zoneText(data)}
      </p>
      {data.options.length === 0 && (
        <ErrorNote>No tenemos un envío para esa dirección. Elige recoger en sucursal o escríbenos por WhatsApp.</ErrorNote>
      )}
      {data.options.map((option) => {
        if (option.fulfillment === "DELIVERY") {
          return (
            <OptionCard
              key="DELIVERY"
              icon={Truck}
              name="shipping"
              title="Te lo llevamos"
              selected={choice === "DELIVERY"}
              onSelect={() => onChoice("DELIVERY")}
              detail={
                <>
                  {option.fee > 0 ? `${money(option.feeWithTax)} con IVA` : "Envío gratis"}
                  {option.leadDays != null && ` · sale en al menos ${option.leadDays} días`}
                  {option.leadDays == null && sameDay && ` · si confirmamos tu pago antes de las ${sameDay}, sale el mismo día`}
                </>
              }
            />
          );
        }
        if (option.fulfillment === "FREIGHT_COLLECT") {
          return option.carriers.map((carrier) => {
            const selected = choice === "FREIGHT_COLLECT" && carrierCode === carrier.code;
            return (
              <OptionCard
                key={carrier.code}
                icon={PackageCheck}
                name="shipping"
                title={carrier.name}
                selected={selected}
                onSelect={() => onCarrier(carrier.code)}
                detail="Fletera. El flete no se cobra aquí: lo pagas a la fletera al recibir. Si quieres saber cuánto cuesta, pídelo en el siguiente paso."
              >
                {selected && (
                  <div className="mt-3 space-y-2">
                    {carrier.services.map((service) => (
                      <label key={service} className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 text-sm has-checked:border-primary">
                        <input
                          type="radio"
                          name={`servicio-${carrier.code}`}
                          checked={freightService === service}
                          onChange={() => onCarrier(carrier.code, service)}
                          className="accent-(--color-primary)"
                        />
                        {freightServiceName[service]}
                      </label>
                    ))}
                  </div>
                )}
              </OptionCard>
            );
          });
        }
        return (
          <OptionCard
            key="CUSTOMER_LABEL"
            icon={Tag}
            name="shipping"
            title="Yo mando mi guía"
            selected={choice === "CUSTOMER_LABEL"}
            onSelect={() => onChoice("CUSTOMER_LABEL")}
            detail={option.packages ? `Tu pedido: ${packagesLine(option.packages)}` : "Usa la paquetería que prefieras."}
          >
            {choice === "CUSTOMER_LABEL" && <p className="mt-2 text-xs text-accent-ink">{labelNotice}</p>}
          </OptionCard>
        );
      })}
    </fieldset>
  );
}

function OptionCard({
  icon: Icon,
  name,
  title,
  detail,
  selected,
  onSelect,
  children,
}: {
  icon: typeof Store;
  name: string;
  title: string;
  detail: ReactNode;
  selected: boolean;
  onSelect: () => void;
  children?: ReactNode;
}) {
  return (
    <div className={cn("rounded-xl border p-4 text-sm transition-colors", selected ? "border-primary bg-primary/5" : "border-border hover:bg-mist/60")}>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="radio" name={name} checked={selected} onChange={onSelect} className="mt-1 accent-(--color-primary)" />
        <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <span>
          <span className="block font-semibold text-primary">{title}</span>
          <span className="block text-xs text-muted-foreground">{detail}</span>
        </span>
      </label>
      {children}
    </div>
  );
}
