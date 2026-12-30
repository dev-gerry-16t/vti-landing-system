import { revalidateTag } from "next/cache";

import { isRevalidateAuthorized } from "@/lib/revalidate";

/**
 * Spec 008: la base llama aquí (pg_net) cuando cambia algo del catálogo.
 * Borra la caché `catalogo` al momento; la siguiente visita lee la base.
 */
export async function POST(request: Request) {
  if (!isRevalidateAuthorized(request.headers.get("authorization"), process.env.REVALIDATE_SECRET)) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  revalidateTag("catalogo", { expire: 0 });
  return Response.json({ ok: true, at: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
