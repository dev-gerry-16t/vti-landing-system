// Configuración central del sitio: cambia aquí el número de WhatsApp, teléfono y datos de contacto.
export const site = {
  name: "VALMARTI",
  tagline: "Soluciones Químicas",
  slogan: "Materia prima para productos de limpieza e higiene.",
  /** Número de WhatsApp en formato internacional, solo dígitos. */
  whatsappNumber: "525637081687",
  whatsappDisplay: "56 3708 1687",
  phoneDisplay: "55 8099 2777",
  phoneHref: "tel:+525580992777",
  website: "valmartifragance.com",
  websiteUrl: "https://valmartifragance.com",
  // Datos por confirmar con el cliente.
  email: "[correo por confirmar]",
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
