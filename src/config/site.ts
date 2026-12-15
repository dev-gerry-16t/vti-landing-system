// Configuración central del sitio: cambia aquí el número de WhatsApp, teléfono y datos de contacto.
export const site = {
  name: "VALMARTI",
  tagline: "Soluciones Químicas",
  slogan: "Materia prima para productos de limpieza e higiene.",
  /** Número de WhatsApp en formato internacional, solo dígitos. */
  whatsappNumber: "525637081687",
  whatsappDisplay: "56 3708 1687",
  phoneDisplay: "56 3708 1687",
  phoneHref: "tel:+525637081687",
  /** Teléfono en formato internacional para datos estructurados. */
  phoneE164: "+525637081687",
  website: "www.valmarti.com.mx",
  websiteUrl: "https://www.valmarti.com.mx",
  email: "contacto@valmarti.com.mx",
  emailHref: "mailto:contacto@valmarti.com.mx",
  /** Webhook del chat de Vale, la asesora en n8n (VALMARTI | Asesor comercial). */
  chatWebhookUrl:
    "https://sofwebsolutions.app.n8n.cloud/webhook/68670b91-79eb-42dc-8420-6837773d020f/chat",
  // Datos por confirmar con el cliente.
  address: "[dirección por confirmar]",
  socials: "[Facebook, Instagram, TikTok por confirmar]",
} as const;

/** Arma el enlace de WhatsApp con el mensaje prellenado y codificado en URL. */
export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${site.whatsappNumber}`;
  const text = message?.trim();
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/** Mensaje estándar de cotización. Con producto: "Hola VALMARTI, me interesa cotizar Esencias hidrosolubles." */
export function quoteMessage(item?: string): string {
  const name = item?.trim();
  return name
    ? `Hola ${site.name}, me interesa cotizar ${name}.`
    : `Hola ${site.name}, me interesa recibir una cotización.`;
}

export function quoteUrl(item?: string): string {
  return buildWhatsAppUrl(quoteMessage(item));
}
