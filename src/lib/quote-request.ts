import { z } from "zod";

import type { CartItem } from "@/lib/cart";

/** Solicitud de cotización desde el carrito (spec 002). La base vuelve a validar todo. */

/** WhatsApp de México: 10 dígitos. Acepta +52, 52 o 521 delante y los quita. */
export function normalizeMxPhone(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 13 && digits.startsWith("521")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("52")) digits = digits.slice(2);
  return digits.length === 10 ? digits : null;
}

export const quoteRequestSchema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre.").max(120, "Máximo 120 caracteres."),
  whatsapp: z
    .string()
    .trim()
    .refine((value) => normalizeMxPhone(value) !== null, "Escribe tu WhatsApp a 10 dígitos."),
  correo: z.string().trim().toLowerCase().email("Escribe un correo válido.").max(254),
  empresa: z.string().trim().max(160, "Máximo 160 caracteres."),
  ciudad: z.string().trim().max(120, "Máximo 120 caracteres."),
  notas: z.string().trim().max(500, "Máximo 500 caracteres."),
});

export type QuoteRequestData = z.infer<typeof quoteRequestSchema>;
export type QuoteRequestErrors = Partial<Record<keyof QuoteRequestData, string>>;

export const emptyQuoteRequest: QuoteRequestData = {
  nombre: "",
  whatsapp: "",
  correo: "",
  empresa: "",
  ciudad: "",
  notas: "",
};

export function validateQuoteRequest(
  data: QuoteRequestData,
): { ok: true; data: QuoteRequestData } | { ok: false; errors: QuoteRequestErrors } {
  const parsed = quoteRequestSchema.safeParse(data);
  if (parsed.success) return { ok: true, data: parsed.data };
  const errors: QuoteRequestErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as keyof QuoteRequestData;
    errors[field] ??= issue.message;
  }
  return { ok: false, errors };
}

/** Cuerpo para la Edge Function `web-quote`: solo SKU y cantidades; el precio sale de la base. */
export function quotePayload(data: QuoteRequestData, items: Pick<CartItem, "sku" | "quantity">[]) {
  const optional = (value: string) => value.trim() || undefined;
  return {
    customer: {
      name: data.nombre.trim(),
      phone: normalizeMxPhone(data.whatsapp) ?? data.whatsapp,
      email: data.correo.trim().toLowerCase(),
      company: optional(data.empresa),
      city: optional(data.ciudad),
      notes: optional(data.notas),
    },
    items: items.map((item) => ({ sku: item.sku, quantity: item.quantity })),
  };
}

export type QuoteResult = {
  folio: string;
  codigo_publico: string;
  link_cotizacion: string;
  total: number;
  valid_until: string;
  correo: string;
  pdf: "enviado" | "fallo";
};

/** Texto para el cliente según la respuesta de `web-quote`. */
export function quoteErrorMessage(status: number, serverMessage?: string): string {
  if (status === 429) return "Ya recibimos varias solicitudes. Inténtalo en una hora o escríbenos por WhatsApp.";
  if (status === 403) return "No pudimos comprobar que no eres un robot. Intenta de nuevo.";
  if (serverMessage && /SKU|precio/i.test(serverMessage)) {
    return "Uno de tus productos ya no tiene precio disponible. Revisa tu carrito: lo marcamos si ya no está a la venta.";
  }
  if (status >= 500 || !serverMessage) return "No pudimos guardar tu cotización. Intenta de nuevo o escríbenos por WhatsApp.";
  return serverMessage;
}
