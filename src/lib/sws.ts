import "server-only";

/**
 * Lectura de Microservicios para la cotización pública (spec 005). Solo en el servidor:
 * la llave nunca llega al navegador. La landing no pide PDFs: solo consulta y descarga.
 */
export type SwsConfig = { url: string; key: string; tenantId: string };

export function swsConfig(): SwsConfig | null {
  const url = process.env.SWS_API_URL?.replace(/\/$/, "");
  const key = process.env.SWS_API_KEY;
  const tenantId = process.env.SWS_TENANT_ID;
  if (!url || !key || !tenantId) return null;
  return { url, key, tenantId };
}

function headers(config: SwsConfig): HeadersInit {
  return { "X-Api-Key": config.key, "X-Tenant-Id": config.tenantId };
}

export async function readQuoteJob(
  config: SwsConfig,
  jobId: string,
): Promise<{ status: string; documentId: string | null }> {
  const response = await fetch(`${config.url}/v1/jobs/${jobId}`, { headers: headers(config), cache: "no-store" });
  if (!response.ok) throw new Error("No se pudo consultar el PDF.");
  const body = (await response.json()) as { status?: string; repository_document_id?: string | null };
  return { status: body.status ?? "QUEUED", documentId: body.repository_document_id ?? null };
}

export async function downloadQuotePdf(config: SwsConfig, documentId: string): Promise<ArrayBuffer> {
  const response = await fetch(`${config.url}/v1/documents/${documentId}`, { headers: headers(config), cache: "no-store" });
  if (!response.ok) throw new Error("No se pudo leer el PDF.");
  return response.arrayBuffer();
}
