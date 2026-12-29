/** Panel del cliente (spec 004): forma de los datos de `my_*` y formatos. Puro, sin Supabase. */

export type QuoteEstado = "VIGENTE" | "VENCIDA" | "CANCELADA" | "PAGADA";

/** Comprobante del checkout (spec 019): en revisión o rechazado; null si no hay o ya se confirmó. */
export type QuotePago = "EN_REVISION" | "RECHAZADO" | null;

export type ClientQuote = {
  id: string;
  folio: string;
  createdAt: string;
  validUntil: string;
  estado: QuoteEstado;
  total: number;
  publicCode: string;
  itemCount: number;
  /** Folio del pedido cuando está pagada (spec 021). */
  orderFolio: string;
  pago: QuotePago;
};

export type ClientCustomer = {
  name: string;
  phone: string;
  email: string;
  company: string;
  city: string;
};

export type QuoteLine = { sku: string; quantity: number };

const text = (value: unknown) => (typeof value === "string" ? value : "");
const number = (value: unknown) => {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? n : 0;
};

/** Filas de `my_quotes()`; descarta lo que no tenga folio y código. */
export function parseQuotes(rows: unknown): ClientQuote[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const r = row as Record<string, unknown>;
    if (!text(r.id) || !text(r.folio) || !text(r.public_code)) return [];
    const estado: QuoteEstado =
      r.estado === "VENCIDA" || r.estado === "CANCELADA" || r.estado === "PAGADA" ? r.estado : "VIGENTE";
    const pago: QuotePago = r.pago === "EN_REVISION" || r.pago === "RECHAZADO" ? r.pago : null;
    return [
      {
        id: text(r.id),
        folio: text(r.folio),
        createdAt: text(r.created_at),
        validUntil: text(r.valid_until),
        estado,
        total: number(r.total),
        publicCode: text(r.public_code),
        itemCount: number(r.item_count),
        orderFolio: text(r.order_folio),
        pago,
      },
    ];
  });
}

/** Respuesta de `my_customer()`. El teléfono queda a 10 dígitos, como se escribe en los formularios. */
export function parseCustomer(row: unknown, fallbackEmail = ""): ClientCustomer {
  const r = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
  return {
    name: text(r.name),
    phone: text(r.phone).replace(/^\+52/, ""),
    email: text(r.email) || fallbackEmail,
    company: text(r.company),
    city: text(r.city),
  };
}

/** Renglones de `my_quote_items()`: solo SKU y cantidad; el resto se pide vigente al catálogo. */
export function parseQuoteLines(rows: unknown): QuoteLine[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const r = row as Record<string, unknown>;
    const quantity = Math.floor(number(r.quantity));
    return text(r.sku) && quantity > 0 ? [{ sku: text(r.sku), quantity }] : [];
  });
}

export const estadoLabel: Record<QuoteEstado, string> = {
  VIGENTE: "Vigente",
  VENCIDA: "Vencida",
  CANCELADA: "Cancelada",
  PAGADA: "Pagada",
};

/** "15 dic 2026", en la hora de la Ciudad de México. */
export function shortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "America/Mexico_City",
  })
    .format(date)
    .replace(/\./g, "");
}

/** Iniciales para el círculo de la cuenta: "Gerardo Aldair" → "GA"; un correo → su primera letra. */
export function initials(label: string): string {
  const words = label.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  const letters = words.slice(0, 2).map((word) => word.charAt(0).toUpperCase());
  return letters.join("") || "?";
}
