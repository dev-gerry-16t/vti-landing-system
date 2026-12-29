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

export type Fulfillment = "PICKUP" | "DELIVERY" | "FREIGHT_COLLECT";
export type FreightService = "OCURRE" | "HOME";

export type CheckoutItem = {
  sku: string;
  product: string;
  presentation: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type CheckoutAddress = {
  recipientName: string;
  recipientPhone: string;
  street: string;
  postalCode: string;
  municipality: string;
  state: string;
  references: string;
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
    pickupName: string;
    address: CheckoutAddress | null;
    deliveryFee: number;
    deliveryTax: number;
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

const fulfillments: Fulfillment[] = ["PICKUP", "DELIVERY", "FREIGHT_COLLECT"];
const isFulfillment = (value: unknown): value is Fulfillment => fulfillments.includes(value as Fulfillment);
const freightService = (value: unknown): FreightService | null =>
  value === "OCURRE" || value === "HOME" ? value : null;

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
            pickupName: text(c.pickup_name),
            address: parseAddress(c.address),
            deliveryFee: number(c.delivery_fee),
            deliveryTax: number(c.delivery_tax),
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

export const freightServiceName: Record<FreightService, string> = {
  OCURRE: "Recoger en la sucursal de la fletera (ocurre)",
  HOME: "Entrega a domicilio de la fletera",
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
