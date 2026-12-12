import { z } from "zod";

import { site } from "@/config/site";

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
  productos: z.array(z.string().max(60)).max(20),
  mensaje: z.string().trim().max(600, "Máximo 600 caracteres."),
});

export type ContactData = z.infer<typeof contactSchema>;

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
  if (data.productos.length > 0) lines.push(`Productos de interés: ${data.productos.join(", ")}`);
  if (data.mensaje) lines.push("", `Mensaje: ${data.mensaje}`);
  return lines.join("\n");
}
