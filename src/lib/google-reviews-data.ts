import "server-only";

import { cacheLife } from "next/cache";
import { connection } from "next/server";

import { parseGoogleReviews, type GoogleReviews } from "@/lib/google-reviews";

const FIELDS = "rating,userRatingCount,googleMapsUri,reviews";

/** Pide la ficha a Google. Lanza el error para que no se guarde en caché. */
async function fetchPlace(placeId: string, key: string): Promise<GoogleReviews> {
  "use cache";
  cacheLife("resenas");
  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=es`,
    { headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS } },
  );
  if (!res.ok) throw new Error(`Places API: ${res.status}`);
  const parsed = parseGoogleReviews(await res.json());
  if (!parsed) throw new Error("Places API: respuesta sin calificación");
  return parsed;
}

/**
 * Calificación y reseñas de la sucursal en Google Maps, guardadas 6 horas (perfil `resenas`, spec 029).
 * Sin llave, sin lugar o con error de Google regresa `null`.
 */
export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  const key = process.env.GOOGLE_PLACES_SERVER_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!key || !placeId) return null;
  try {
    return await fetchPlace(placeId, key);
  } catch {
    // Si falla durante el build, esta parte se arma en la visita en vez de quedar fija con el error.
    await connection();
    return null;
  }
}
