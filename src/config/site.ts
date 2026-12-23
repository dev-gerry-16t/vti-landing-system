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
  /** Google Analytics 4 (spec 012): propiedad «Landing VALMARTI». */
  analytics: { gaId: "G-V0M28LS5LS" },
  /** Webhook del chat de Marti en n8n (VALMARTI | Marti · Canal web, que llama al núcleo con canal WEB). */
  chatWebhookUrl:
    "https://sofwebsolutions.app.n8n.cloud/webhook/b3e17d1f-6c53-4bd8-8981-541214209d02/chat",
  /** Sucursal: dirección, coordenadas de la ficha de Google Maps y enlaces del mapa. */
  address: "Av. Acueducto 35, Panorámica, 55036 Ecatepec de Morelos, Méx.",
  branch: {
    street: "Av. Acueducto 35",
    neighborhood: "Panorámica",
    postalCode: "55036",
    city: "Ecatepec de Morelos",
    state: "Estado de México",
    /** Horario de atención, en formato de 24 h. Entre semana se cierra de 4 a 5 p.m. */
    hours: [
      {
        days: "Lunes a viernes",
        spans: [["09:00", "16:00"], ["17:00", "18:00"]],
        schemaDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      },
      { days: "Sábado", spans: [["09:00", "13:30"]], schemaDays: ["Saturday"] },
      { days: "Domingo", spans: [], schemaDays: ["Sunday"] },
    ],
    lat: 19.5894048,
    lng: -99.0427575,
    mapsUrl:
      "https://www.google.com/maps/place/Valmarti+Soluciones+Qu%C3%ADmicas/@19.5894098,-99.0453378,17z/data=!3m1!4b1!4m6!3m5!1s0x85d1f1823551a567:0xb706ac411ca141b6!8m2!3d19.5894048!4d-99.0427575!16s%2Fg%2F11y1j2k3m1?hl=es",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=19.5894048,-99.0427575",
    /** Mapa insertado de Google ("Compartir → Insertar un mapa"), sin llave de API, con la ficha del negocio. */
    embedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1200!2d-99.0427575!3d19.5894048!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85d1f1823551a567%3A0xb706ac411ca141b6!2sValmarti%20Soluciones%20Qu%C3%ADmicas!5e0!3m2!1ses-419!2smx!4v1765700000000!5m2!1ses-419!2smx",
  },
  /**
   * Responsable de los datos personales. Hoy es una persona física con actividad empresarial que
   * usa VALMARTI como nombre comercial. Al constituirse la empresa, cambia aquí la razón social y el
   * régimen, y actualiza `updated` del aviso de privacidad.
   */
  legal: {
    owner: "Guillermo Abraham Rodríguez Chimal",
    regime: "persona física con actividad empresarial",
    privacyEmail: "contacto@valmarti.com.mx",
  },
  /** Redes sociales oficiales, en el orden en que se muestran. */
  socials: [
    { id: "facebook", name: "Facebook", handle: "VALMARTI", href: "https://www.facebook.com/profile.php?id=61560650097271" },
    { id: "instagram", name: "Instagram", handle: "@guillermo_valmarti", href: "https://www.instagram.com/guillermo_valmarti/" },
    { id: "tiktok", name: "TikTok", handle: "@valmartisolucione", href: "https://www.tiktok.com/@valmartisolucione" },
  ],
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
