/** Checkout (spec 019): forma de lo que devuelve `checkout_view`. Puro, sin Supabase: lo usan servidor y navegador. */

export type CheckoutState =
  | "NOT_FOUND"
  | "OPEN"
  | "IN_REVIEW"
  | "REJECTED"
  | "EXPIRED"
  | "CANCELLED"
  | "UNAVAILABLE"
  | "PAID";

export type Fulfillment = "PICKUP" | "DELIVERY" | "FREIGHT_COLLECT" | "CUSTOMER_LABEL";
export type FreightService = "OCURRE" | "HOME";
/** Zona de la dirección (spec 048 de la base): LOCAL dentro del radio, METRO área metropolitana, NATIONAL el resto. */
export type DeliveryZone = "LOCAL" | "METRO" | "NATIONAL";
export type LocationSource = "PLACES" | "PIN" | "POSTAL_CODE";
export type Packages = { packages: number; weightKg: number };

export type CheckoutItem = {
  sku: string;
  product: string;
  presentation: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  /** Importe de la partida antes de IVA; es lo que se muestra en «Tu pedido». */
  lineSubtotal: number;
  /** Partida de la cotización; con ella se guardan los envases a cambio (spec 053 de la base). */
  quoteItemId: string;
  /** El cliente puede entregar el envase vacío y se le descuenta `containerPrice` antes de IVA. */
  containerExchange: boolean;
  containerName: string;
  containerPrice: number;
  /** Tasa de IVA de la partida (0.16), para calcular el descuento con IVA. */
  taxRate: number;
  containersReturned: number;
};

export type CheckoutAddress = {
  recipientName: string;
  recipientPhone: string;
  street: string;
  postalCode: string;
  municipality: string;
  state: string;
  references: string;
  latitude: number | null;
  longitude: number | null;
};

export type FulfillmentMethod = {
  code: Fulfillment;
  name: string;
  description: string;
  requiresAddress: boolean;
};

export type FreightQuote = { service: FreightService; carrierName: string; amount: number; quotedAt: string };

export type CheckoutData = {
  state: Exclude<CheckoutState, "NOT_FOUND" | "PAID" | "CANCELLED" | "UNAVAILABLE">;
  canSubmitLate: boolean;
  quote: {
    folio: string;
    contactName: string;
    /** Correo enmascarado de la cuenta que ya verá el pedido; vacío si la cotización no es de una cuenta. */
    accountEmail: string;
    createdAt: string;
    validUntil: string;
    subtotal: number;
    tax: number;
    total: number;
    items: CheckoutItem[];
  };
  account: { bankName: string; accountHolder: string; accountNumber: string; clabe: string };
  options: {
    methods: FulfillmentMethod[];
    deliveryFeeMode: "FREE" | "FIXED";
    deliveryFee: number;
    /** Hasta dónde llega el reparto propio, en km desde la sucursal; null si no hay radio. */
    deliveryRadiusKm: number | null;
    sameDayEnabled: boolean;
    sameDayCutoff: string;
  };
  checkout: {
    fulfillment: Fulfillment;
    freightService: FreightService | null;
    deliveryZone: DeliveryZone | null;
    carrierCode: string;
    carrierName: string;
    /** Días mínimos del reparto metropolitano; null fuera de METRO. */
    leadDays: number | null;
    /** Bultos y peso estimados, solo con «Yo mando mi guía». */
    packages: Packages | null;
    pickupName: string;
    address: CheckoutAddress | null;
    deliveryFee: number;
    deliveryTax: number;
    /** La entrega permite el envase a cambio: recoger en sucursal o reparto propio. */
    containerReturnsAllowed: boolean;
    /** Descuento por envases a cambio, antes de IVA, y su IVA. */
    containerCredit: number;
    containerCreditTax: number;
    amountDue: number;
    freightQuoteRequestedAt: string;
    freightQuotes: FreightQuote[];
  } | null;
  lastAttempt: { status: "SUBMITTED" | "REJECTED" | "CONFIRMED"; submittedAt: string; rejectionReason: string } | null;
};

export type CheckoutView =
  | { state: "NOT_FOUND" }
  | { state: "PAID"; orderFolio: string }
  | { state: "CANCELLED" | "UNAVAILABLE"; folio: string }
  | CheckoutData;

const text = (value: unknown) => (typeof value === "string" ? value : "");
const number = (value: unknown) => {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? n : 0;
};
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
const list = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? value.map(record) : []);

const fulfillments: Fulfillment[] = ["PICKUP", "DELIVERY", "FREIGHT_COLLECT", "CUSTOMER_LABEL"];
const isFulfillment = (value: unknown): value is Fulfillment => fulfillments.includes(value as Fulfillment);
const freightService = (value: unknown): FreightService | null =>
  value === "OCURRE" || value === "HOME" ? value : null;
const deliveryZone = (value: unknown): DeliveryZone | null =>
  value === "LOCAL" || value === "METRO" || value === "NATIONAL" ? value : null;
const coordinate = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};
const nullableNumber = (value: unknown): number | null => (value === null || value === undefined ? null : number(value));
export function parsePackages(value: unknown): Packages | null {
  const p = record(value);
  if (p.packages === undefined || p.packages === null) return null;
  return { packages: number(p.packages), weightKg: number(p.weight_kg) };
}

/** «ge•••@gmail.com», igual que `mask_email` de la base. */
export function maskEmail(email: string): string {
  const [local, domain] = email.toLowerCase().split("@");
  if (!local || !domain) return "";
  return `${local.slice(0, 2)}•••@${domain}`;
}

/** Teléfono a 10 dígitos, como se escribe en el formulario (la base lo guarda con +52). */
export const localPhone = (phone: string) => phone.replace(/^\+?52/, "").replace(/\D/g, "").slice(-10);

export function parseAddress(value: unknown): CheckoutAddress | null {
  const a = record(value);
  if (!text(a.postal_code)) return null;
  return {
    recipientName: text(a.recipient_name),
    recipientPhone: localPhone(text(a.recipient_phone)),
    street: text(a.street),
    postalCode: text(a.postal_code),
    municipality: text(a.municipality),
    state: text(a.state),
    references: text(a.references),
    latitude: coordinate(a.latitude),
    longitude: coordinate(a.longitude),
  };
}

export function parseCheckout(raw: unknown): CheckoutView {
  const r = record(raw);
  const state = text(r.state) as CheckoutState;

  if (state === "PAID") return { state, orderFolio: text(r.order_folio) };
  if (state === "CANCELLED" || state === "UNAVAILABLE") return { state, folio: text(r.folio) };
  if (state !== "OPEN" && state !== "IN_REVIEW" && state !== "REJECTED" && state !== "EXPIRED") {
    return { state: "NOT_FOUND" };
  }

  const q = record(r.quote);
  const acc = record(r.account);
  const opt = record(r.options);
  const c = r.checkout ? record(r.checkout) : null;
  const last = r.last_attempt ? record(r.last_attempt) : null;

  return {
    state,
    canSubmitLate: r.can_submit_late === true,
    quote: {
      folio: text(q.folio),
      contactName: text(q.contact_name),
      accountEmail: text(q.account_email),
      createdAt: text(q.created_at),
      validUntil: text(q.valid_until),
      subtotal: number(q.subtotal),
      tax: number(q.tax),
      total: number(q.total),
      items: list(q.items).map((i) => ({
        sku: text(i.sku),
        product: text(i.product),
        presentation: text(i.presentation),
        quantity: number(i.quantity),
        unitPrice: number(i.unit_price),
        lineTotal: Math.round((number(i.line_subtotal) + number(i.line_tax)) * 100) / 100,
        lineSubtotal: number(i.line_subtotal),
        quoteItemId: text(i.quote_item_id),
        containerExchange: i.container_exchange === true && number(i.container_price) > 0,
        containerName: text(i.container_name),
        containerPrice: number(i.container_price),
        taxRate: number(i.line_subtotal) > 0 ? Math.round((number(i.line_tax) / number(i.line_subtotal)) * 10000) / 10000 : 0,
        containersReturned: number(i.containers_returned),
      })),
    },
    account: {
      bankName: text(acc.bank_name),
      accountHolder: text(acc.account_holder),
      accountNumber: text(acc.account_number),
      clabe: text(acc.clabe),
    },
    options: {
      methods: list(opt.methods).flatMap((m) =>
        isFulfillment(m.code)
          ? [{ code: m.code, name: text(m.name), description: text(m.description), requiresAddress: m.requires_address === true }]
          : [],
      ),
      deliveryFeeMode: opt.delivery_fee_mode === "FIXED" ? "FIXED" : "FREE",
      deliveryFee: number(opt.delivery_fee),
      deliveryRadiusKm: number(opt.delivery_radius_km) > 0 ? number(opt.delivery_radius_km) : null,
      sameDayEnabled: opt.same_day_enabled === true,
      sameDayCutoff: text(opt.same_day_cutoff),
    },
    checkout:
      c && isFulfillment(c.fulfillment)
        ? {
            fulfillment: c.fulfillment,
            freightService: freightService(c.freight_service),
            deliveryZone: deliveryZone(c.delivery_zone),
            carrierCode: text(c.carrier_code),
            carrierName: text(c.carrier_name),
            leadDays: nullableNumber(c.lead_days),
            packages: parsePackages(c.packages),
            pickupName: text(c.pickup_name),
            address: parseAddress(c.address),
            deliveryFee: number(c.delivery_fee),
            deliveryTax: number(c.delivery_tax),
            containerReturnsAllowed: c.container_returns_allowed === true,
            containerCredit: number(c.container_credit),
            containerCreditTax: number(c.container_credit_tax),
            amountDue: number(c.amount_due),
            freightQuoteRequestedAt: text(c.freight_quote_requested_at),
            freightQuotes: list(c.freight_quotes).flatMap((f) => {
              const service = freightService(f.service);
              return service
                ? [{ service, carrierName: text(f.carrier_name), amount: number(f.amount), quotedAt: text(f.quoted_at) }]
                : [];
            }),
          }
        : null,
    lastAttempt:
      last && (last.status === "SUBMITTED" || last.status === "REJECTED" || last.status === "CONFIRMED")
        ? { status: last.status, submittedAt: text(last.submitted_at), rejectionReason: text(last.rejection_reason) }
        : null,
  };
}

export type Carrier = { code: string; name: string; services: FreightService[] };

/** Una forma de envío que la base ofrece para la dirección (`checkout_shipping_options`). */
export type ShippingOption =
  | { fulfillment: "DELIVERY"; fee: number; feeWithTax: number; leadDays: number | null }
  | { fulfillment: "FREIGHT_COLLECT"; carriers: Carrier[] }
  | { fulfillment: "CUSTOMER_LABEL"; packages: Packages | null };

export type ShippingOptions = {
  zone: DeliveryZone;
  locationSource: LocationSource | null;
  distanceKm: number | null;
  /** El CP no está en la caché: hay que pedir sus coordenadas y volver a preguntar. */
  needsGeocode: boolean;
  options: ShippingOption[];
};

export function parseShippingOptions(raw: unknown): ShippingOptions | null {
  const r = record(raw);
  const zone = deliveryZone(r.zone);
  if (!zone) return null;
  const source = r.location_source;
  return {
    zone,
    locationSource: source === "PLACES" || source === "PIN" || source === "POSTAL_CODE" ? source : null,
    distanceKm: nullableNumber(r.distance_km),
    needsGeocode: r.needs_geocode === true,
    options: list(r.options).flatMap((o): ShippingOption[] => {
      if (o.fulfillment === "DELIVERY") {
        return [{ fulfillment: "DELIVERY", fee: number(o.fee), feeWithTax: number(o.fee_with_tax), leadDays: nullableNumber(o.lead_days) }];
      }
      if (o.fulfillment === "FREIGHT_COLLECT") {
        const carriers = list(o.carriers).flatMap((c): Carrier[] => {
          const services = (Array.isArray(c.services) ? c.services : []).flatMap((s) => {
            const service = freightService(s);
            return service ? [service] : [];
          });
          return text(c.code) && services.length ? [{ code: text(c.code), name: text(c.name), services }] : [];
        });
        return carriers.length ? [{ fulfillment: "FREIGHT_COLLECT", carriers }] : [];
      }
      if (o.fulfillment === "CUSTOMER_LABEL") {
        return [{ fulfillment: "CUSTOMER_LABEL", packages: parsePackages(o.packages) }];
      }
      return [];
    }),
  };
}

/** «6 bultos · 30 kg aprox.» */
export function packagesLine(p: Packages): string {
  const kg = p.weightKg.toLocaleString("es-MX", { maximumFractionDigits: 1 });
  return `${p.packages} ${p.packages === 1 ? "bulto" : "bultos"} · ${kg} kg aprox.`;
}

export const freightServiceName: Record<FreightService, string> = {
  OCURRE: "Recoges en la sucursal de la fletera (ocurre)",
  HOME: "Envío a domicilio: te lo llevan a tu dirección",
};

export const freightServiceShort: Record<FreightService, string> = {
  OCURRE: "Ocurre",
  HOME: "A domicilio",
};

export function addressLine(a: CheckoutAddress): string {
  return [a.street, `CP ${a.postalCode}`, a.municipality, a.state].filter(Boolean).join(", ");
}

/** "15 de diciembre de 2026, 10:30", en la hora de la Ciudad de México. */
export function longDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Mexico_City",
  }).format(date);
}

export function longDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Mexico_City",
  }).format(date);
}

/** Envases a cambio que el cliente marcó, por partida (`quoteItemId` → piezas). */
export type ContainerCounts = Record<string, number>;

/** Lo que manda `checkout_save_container_returns`: solo partidas a cambio, piezas enteras de 1 a la cantidad. */
export function containerReturnsPayload(items: CheckoutItem[], counts: ContainerCounts) {
  return items.flatMap((item) => {
    if (!item.containerExchange) return [];
    const n = Math.min(Math.max(Math.trunc(counts[item.quoteItemId] ?? 0), 0), item.quantity);
    return n > 0 ? [{ quote_item_id: item.quoteItemId, quantity: n }] : [];
  });
}

/** Descuento que verá el cliente antes de guardar: envases antes de IVA y con IVA, como lo calcula la base. */
export function containerCreditPreview(items: CheckoutItem[], counts: ContainerCounts) {
  let credit = 0;
  let withTax = 0;
  let pieces = 0;
  for (const { quote_item_id, quantity } of containerReturnsPayload(items, counts)) {
    const item = items.find((i) => i.quoteItemId === quote_item_id)!;
    credit += quantity * item.containerPrice;
    withTax += quantity * item.containerPrice * (1 + item.taxRate);
    pieces += quantity;
  }
  const round = (n: number) => Math.round(n * 100) / 100;
  return { credit: round(credit), withTax: round(withTax), pieces };
}

/** «2 tambos», «1 olla», «3 envases». */
export function containerWord(name: string, n: number): string {
  const lower = name.toLowerCase();
  const base = lower.startsWith("tambo") ? "tambo" : lower.startsWith("olla") ? "olla" : lower.includes("cubeta") ? "cubeta" : lower.startsWith("porr") ? "porrón" : "envase";
  const plural = base === "porrón" ? "porrones" : `${base}s`;
  return `${n} ${n === 1 ? base : plural}`;
}

export type ContainerKind = "porron" | "tambo" | "olla" | "cubeta" | "envase";

/** Tipo de envase por su nombre en el catálogo de envases. */
export function containerKind(name: string): ContainerKind {
  const n = name.toLowerCase();
  if (n.includes("porr")) return "porron";
  if (n.includes("tambo")) return "tambo";
  if (n.includes("olla")) return "olla";
  if (n.includes("cubeta")) return "cubeta";
  return "envase";
}

/** «Tambo 200 Lts» → «Tambo de 200 litros»; «Envase Cubeta - 19 kg» → «Cubeta de 19 kg». */
export function containerLabel(name: string): string {
  const clean = name.replace(/^envase\s+/i, "").replace(/\s+-\s+/, " ").trim();
  const m = clean.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(lts?|l|litros?|kg)\.?$/i);
  if (!m) return clean;
  const unit = /^kg$/i.test(m[3]) ? "kg" : Number(m[2]) === 1 ? "litro" : "litros";
  return `${m[1]} de ${m[2]} ${unit}`;
}

/** Qué contesta el cliente: no lleva envases, lleva todos o solo algunos. */
export type ContainerMode = "none" | "all" | "some";

/** Lo que ya está guardado, leído como respuesta. */
export function containerModeOf(items: CheckoutItem[]): ContainerMode {
  const exchange = items.filter((i) => i.containerExchange);
  const pieces = exchange.reduce((n, i) => n + i.containersReturned, 0);
  if (pieces === 0) return "none";
  return exchange.every((i) => i.containersReturned >= i.quantity) ? "all" : "some";
}

/** Envases por partida según la respuesta; con «algunos» se usa lo que marcó. */
export function countsForMode(items: CheckoutItem[], mode: ContainerMode, some: ContainerCounts): ContainerCounts {
  const exchange = items.filter((i) => i.containerExchange);
  return Object.fromEntries(
    exchange.map((i) => [
      i.quoteItemId,
      mode === "all" ? i.quantity : mode === "none" ? 0 : Math.min(Math.max(Math.trunc(some[i.quoteItemId] ?? 0), 0), i.quantity),
    ]),
  );
}
