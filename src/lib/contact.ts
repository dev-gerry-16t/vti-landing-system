import { z } from "zod";

import { site } from "@/config/site";
import { categories } from "@/data/categories";

export const CLIENT_TYPES = ["Emprendedor", "Fabricante", "Distribuidor", "Otro"] as const;

export const contactSchema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre.").max(80, "Máximo 80 caracteres."),
  empresa: z.string().trim().max(80, "Máximo 80 caracteres."),
  ciudad: z.string().trim().min(2, "Escribe tu ciudad o estado.").max(80, "Máximo 80 caracteres."),
  whatsapp: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s()-]{10,20}$/, "Escribe un número de WhatsApp válido (10 dígitos)."),
  tipo: z.enum(CLIENT_TYPES),
  /** Id de categoría de `src/data/categories.ts` (spec 018), no el nombre. */
  productos: z.array(z.string().max(60)).max(20),
  mensaje: z.string().trim().max(600, "Máximo 600 caracteres."),
});

export type ContactData = z.infer<typeof contactSchema>;

/** Clave de `sessionStorage` con el mensaje de WhatsApp de respaldo, si el guardado falla. */
export const CONTACT_FALLBACK_KEY = "valmarti:contacto-whatsapp";

/** Clave de `sessionStorage` que marca que en esta visita ya se guardó una solicitud. */
export const CONTACT_SENT_KEY = "valmarti:contacto-enviado";

/** Mensaje corto de «Gracias», sin datos personales. */
export const CONTACT_SENT_MESSAGE = `Hola ${site.name}, acabo de enviar una solicitud desde la página.`;

const categoryById = new Map(categories.map((category) => [category.id, category]));

/** Nombres de las categorías marcadas, en el orden del formulario. Los id desconocidos se omiten. */
export function interestNames(ids: string[]): string[] {
  return ids.flatMap((id) => {
    const category = categoryById.get(id);
    return category ? [category.name] : [];
  });
}

/** Convierte los datos del formulario en el mensaje que se envía por WhatsApp. */
export function buildContactMessage(data: ContactData): string {
  const lines = [
    `Hola ${site.name}, me interesa recibir una cotización.`,
    "",
    `Nombre: ${data.nombre}`,
  ];
  if (data.empresa) lines.push(`Empresa: ${data.empresa}`);
  lines.push(
    `Ciudad/Estado: ${data.ciudad}`,
    `WhatsApp: ${data.whatsapp}`,
    `Tipo de cliente: ${data.tipo}`,
  );
  const interests = interestNames(data.productos);
  if (interests.length > 0) lines.push(`Productos de interés: ${interests.join(", ")}`);
  if (data.mensaje) lines.push("", `Mensaje: ${data.mensaje}`);
  return lines.join("\n");
}

/** Cuerpo de `contact` para la Edge Function `web-contact` (spec 042 de la base). */
export function contactPayload(data: ContactData) {
  return {
    name: data.nombre,
    company: data.empresa,
    city: data.ciudad,
    phone: data.whatsapp,
    customer_type: data.tipo.toUpperCase(),
    interests: data.productos.filter((id) => categoryById.has(id)),
    message: data.mensaje,
  };
}

/** Dirección de «Gracias» después de guardar: solo los id de categoría, nunca datos personales. */
export function thanksHref(ids: string[]): string {
  const known = ids.filter((id) => categoryById.has(id));
  return known.length ? `/gracias?intereses=${known.join(",")}` : "/gracias";
}

/**
 * `?intereses=` de «Gracias» → categorías del catálogo (`catalogSlug`), sin repetir.
 * Ignora lo que no sea un id conocido.
 */
export function interestCatalogSlugs(param: string | string[] | undefined): string[] {
  const raw = Array.isArray(param) ? param.join(",") : (param ?? "");
  const slugs = raw
    .split(",")
    .map((id) => categoryById.get(id.trim())?.catalogSlug)
    .filter((slug): slug is string => Boolean(slug));
  return [...new Set(slugs)];
}
