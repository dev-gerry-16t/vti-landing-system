import { describe, expect, it } from "vitest";

import { parseGoogleReviews, ratingSummary } from "@/lib/google-reviews";

const review = (over: Record<string, unknown> = {}) => ({
  rating: 5,
  text: { text: "Excelente atención y buenos precios.", languageCode: "es" },
  originalText: { text: "Excelente atención y buenos precios.", languageCode: "es" },
  relativePublishTimeDescription: "Hace 1 mes",
  googleMapsUri: "https://www.google.com/maps/reviews/1",
  authorAttribution: {
    displayName: "Juan Pérez",
    uri: "https://www.google.com/maps/contrib/1",
    photoUri: "https://lh3.googleusercontent.com/a/foto",
  },
  ...over,
});

describe("parseGoogleReviews", () => {
  it("lee calificación, total, enlace y reseñas", () => {
    const data = parseGoogleReviews({
      rating: 4.8,
      userRatingCount: 37,
      googleMapsUri: "https://maps.google.com/?cid=1",
      reviews: [review()],
    });
    expect(data).toEqual({
      rating: 4.8,
      total: 37,
      mapsUrl: "https://maps.google.com/?cid=1",
      reviews: [
        {
          rating: 5,
          text: "Excelente atención y buenos precios.",
          author: "Juan Pérez",
          authorUrl: "https://www.google.com/maps/contrib/1",
          authorPhoto: "https://lh3.googleusercontent.com/a/foto",
          when: "Hace 1 mes",
          url: "https://www.google.com/maps/reviews/1",
        },
      ],
    });
  });

  it("sin reseñas regresa la calificación con la lista vacía", () => {
    expect(parseGoogleReviews({ rating: 5, userRatingCount: 2 })?.reviews).toEqual([]);
  });

  it("quita reseñas sin texto, sin autor o de menos de 4 estrellas", () => {
    const data = parseGoogleReviews({
      rating: 4.2,
      userRatingCount: 10,
      reviews: [
        review({ text: undefined, originalText: undefined }),
        review({ authorAttribution: {} }),
        review({ rating: 3 }),
        review({ rating: 4 }),
      ],
    });
    expect(data?.reviews.map((r) => r.rating)).toEqual([4]);
  });

  it("usa el texto original si no viene el traducido", () => {
    const data = parseGoogleReviews({
      rating: 5,
      userRatingCount: 1,
      reviews: [review({ text: undefined, originalText: { text: "Great service" } })],
    });
    expect(data?.reviews[0].text).toBe("Great service");
  });

  it("sin foto ni perfil deja esos campos en null", () => {
    const data = parseGoogleReviews({
      rating: 5,
      userRatingCount: 1,
      reviews: [review({ authorAttribution: { displayName: "Ana" }, googleMapsUri: undefined })],
    });
    expect(data?.reviews[0]).toMatchObject({ author: "Ana", authorUrl: null, authorPhoto: null, url: null });
  });

  it("una respuesta de error o sin calificación regresa null", () => {
    expect(parseGoogleReviews({ error: { code: 403, message: "API key not valid" } })).toBeNull();
    expect(parseGoogleReviews({ rating: 5, userRatingCount: 0 })).toBeNull();
    expect(parseGoogleReviews(null)).toBeNull();
    expect(parseGoogleReviews("x")).toBeNull();
  });
});

describe("ratingSummary", () => {
  it("una decimal y el total con separador", () => {
    expect(ratingSummary({ rating: 5, total: 5 })).toBe("5.0 · 5 reseñas en Google");
    expect(ratingSummary({ rating: 4.75, total: 1234 })).toBe("4.8 · 1,234 reseñas en Google");
    expect(ratingSummary({ rating: 4, total: 1 })).toBe("4.0 · 1 reseña en Google");
  });
});
