/** Reseñas de la ficha de Google Maps de la sucursal (spec 029). Funciones puras: la llamada vive en `google-reviews-data.ts`. */

export type GoogleReview = {
  rating: number;
  text: string;
  author: string;
  authorUrl: string | null;
  authorPhoto: string | null;
  when: string;
  url: string | null;
};

export type GoogleReviews = {
  rating: number;
  total: number;
  mapsUrl: string | null;
  reviews: GoogleReview[];
};

/** Solo se muestran reseñas de esta calificación o más; el promedio del encabezado siempre es el real. */
export const MIN_REVIEW_RATING = 4;

type LocalizedText = { text?: unknown } | undefined;

type RawReview = {
  rating?: unknown;
  text?: LocalizedText;
  originalText?: LocalizedText;
  relativePublishTimeDescription?: unknown;
  googleMapsUri?: unknown;
  authorAttribution?: { displayName?: unknown; uri?: unknown; photoUri?: unknown };
};

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

function parseReview(raw: RawReview): GoogleReview | null {
  const rating = num(raw.rating);
  const text = str(raw.text?.text) ?? str(raw.originalText?.text);
  const author = str(raw.authorAttribution?.displayName);
  if (rating === null || rating < MIN_REVIEW_RATING || !text || !author) return null;
  return {
    rating,
    text,
    author,
    authorUrl: str(raw.authorAttribution?.uri),
    authorPhoto: str(raw.authorAttribution?.photoUri),
    when: str(raw.relativePublishTimeDescription) ?? "",
    url: str(raw.googleMapsUri),
  };
}

/** Lee la respuesta de Places API (New). Sin calificación o con error regresa `null`. */
export function parseGoogleReviews(json: unknown): GoogleReviews | null {
  if (!json || typeof json !== "object") return null;
  const data = json as { rating?: unknown; userRatingCount?: unknown; googleMapsUri?: unknown; reviews?: unknown };
  const rating = num(data.rating);
  const total = num(data.userRatingCount);
  if (rating === null || !total) return null;
  const reviews = Array.isArray(data.reviews)
    ? data.reviews.flatMap((r) => {
        const review = r && typeof r === "object" ? parseReview(r as RawReview) : null;
        return review ? [review] : [];
      })
    : [];
  return { rating, total, mapsUrl: str(data.googleMapsUri), reviews };
}

/** «5.0 · 5 reseñas en Google» */
export function ratingSummary({ rating, total }: Pick<GoogleReviews, "rating" | "total">): string {
  const count = new Intl.NumberFormat("es-MX").format(total);
  return `${rating.toFixed(1)} · ${count} ${total === 1 ? "reseña" : "reseñas"} en Google`;
}
