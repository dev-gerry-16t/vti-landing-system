import "server-only";

import { createClient } from "@supabase/supabase-js";

import { publicSupabaseEnv } from "@/lib/supabase/env";
import { readQuoteJob, swsConfig } from "@/lib/sws";

/**
 * Cotización pública por su código (spec 005, antes /c/{código} del backoffice, spec 011).
 * El código es el `public_code` de la cotización: un UUID que no se adivina. Nunca el id ni el folio.
 */
const codePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const longDate = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

export type PublicQuote = {
  folio: string;
  estado: "VIGENTE" | "VENCIDA" | "CANCELADA";
  validUntil: string;
  // LISTO: se puede abrir. PREPARANDO: Microservicios lo está armando. PENDIENTE: no hay trabajo o falló.
  pdf: "LISTO" | "PREPARANDO" | "PENDIENTE";
  documentId: string | null;
};

type PublicQuoteRow = {
  folio: string;
  estado: PublicQuote["estado"];
  valid_until: string;
  pdf_status: string | null;
  pdf_job_id: string | null;
  pdf_document_id: string | null;
};

export function isQuoteCode(code: string): boolean {
  return codePattern.test(code);
}

export async function loadPublicQuote(code: string): Promise<PublicQuote | null> {
  if (!isQuoteCode(code)) return null;
  const env = publicSupabaseEnv();
  if (!env) throw new Error("Falta la configuración pública de Supabase.");

  const supabase = createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
  const { data, error } = await supabase.rpc("public_quote_pdf", { p_code: code });
  if (error) throw new Error(error.message);
  if (!data) return null;

  const row = data as PublicQuoteRow;
  const quote: PublicQuote = {
    folio: row.folio,
    estado: row.estado,
    validUntil: longDate.format(new Date(row.valid_until)),
    pdf: "PENDIENTE",
    documentId: null,
  };
  if (quote.estado !== "VIGENTE") return quote;

  if (row.pdf_status === "DONE" && row.pdf_document_id) {
    return { ...quote, pdf: "LISTO", documentId: row.pdf_document_id };
  }

  if (row.pdf_status === "QUEUED" && row.pdf_job_id) {
    const config = swsConfig();
    if (!config) return { ...quote, pdf: "PREPARANDO" };
    try {
      const job = await readQuoteJob(config, row.pdf_job_id);
      if (job.documentId && (job.status === "DONE" || job.status === "READY")) {
        return { ...quote, pdf: "LISTO", documentId: job.documentId };
      }
      if (job.status === "FAILED" || job.status === "CANCELLED") return quote;
    } catch {
      // Si Microservicios no contesta, se vuelve a preguntar en la siguiente recarga.
    }
    return { ...quote, pdf: "PREPARANDO" };
  }

  return quote;
}
