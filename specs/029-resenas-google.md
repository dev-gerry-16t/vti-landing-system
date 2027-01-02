# Spec 029 — Reseñas de Google en «Lo que dicen nuestros clientes»

Estado: implementado en TEST
Depende de: nada en la base. Usa Places API (New) de Google.

## Objetivo

La sección «Lo que dicen nuestros clientes.» hoy muestra tres tarjetas de relleno (`testimonials` en `src/data/content.ts`). Se cambian por las reseñas reales de la ficha de Google Maps de la sucursal, con la calificación y el total, sin inventar nada y sin capturarlas a mano.

## Fuente de datos

- Places API (New), detalles del lugar: `GET https://places.googleapis.com/v1/places/{GOOGLE_PLACE_ID}?languageCode=es`, con la llave en el encabezado `X-Goog-Api-Key` y `X-Goog-FieldMask: rating,userRatingCount,googleMapsUri,reviews`.
- Se piden solo esos campos: la máscara define el costo.
- Google regresa como máximo 5 reseñas y elige cuáles. No hay paginación ni filtro por la API.
- Variables de entorno, solo servidor (sin `NEXT_PUBLIC_`):
  - `GOOGLE_PLACES_SERVER_KEY`: llave restringida a Places API (New), distinta de `NEXT_PUBLIC_GOOGLE_MAPS_KEY` del checkout.
  - `GOOGLE_PLACE_ID`: `ChIJZ6VRNYLx0YURtkGhHEGsBrc` (Valmarti Soluciones Químicas).
- Comprobado el 30 dic 2026: la llave responde, 5.0 con 5 reseñas.

## Alcance

- `src/lib/google-reviews.ts` (solo servidor):
  - `getGoogleReviews()` hace la llamada con `"use cache"`, perfil `resenas` en `next.config.ts` (`revalidate` de 6 horas, `expire` de 1 día). Unas 4 llamadas al día.
  - Si falta una variable, Google responde con error o no hay reseñas, regresa `null`. Un error no se guarda en caché.
  - `parseGoogleReviews(json)` es pura: toma calificación, total, enlace a Maps y, por reseña, estrellas, texto (`text.text`, o `originalText.text` si no hay), autor (`authorAttribution.displayName`, `uri`, `photoUri`) y fecha relativa (`relativePublishTimeDescription`).
  - Solo se muestran reseñas de 4 o 5 estrellas y con texto. La calificación y el total del encabezado son siempre los reales de Google.
- `Testimonials` sale de `src/components/landing/Sections.tsx` (que es de cliente) a `src/components/landing/Testimonials.tsx`, componente de servidor asíncrono, con las tarjetas en `ReviewCards.tsx`; va dentro de `<Suspense>` en `src/app/page.tsx` para no frenar la portada:
  - Título sin cambio: «Lo que dicen nuestros clientes.»
  - Debajo: estrellas, «5.0 · 5 reseñas en Google», con los números que vengan.
  - Tarjetas: estrellas, texto (cortado a 6 líneas con «Leer más» que abre la reseña en Google), foto y nombre del autor con enlace a su perfil, y la fecha relativa. Hasta 3 en cuadrícula. Si hay más de 3, carrusel con `embla-carousel-react`.
  - Atribución: «Reseñas de Google» y el botón «Ver todas en Google Maps» (`googleMapsUri`, o `site.branch.mapsUrl` de respaldo).
  - La foto del autor se muestra con `<img>` (`referrerPolicy="no-referrer"`), sin `next/image`, para no abrir dominios en la configuración.
  - Si `getGoogleReviews()` regresa `null`, la sección muestra solo el título y el botón a Google Maps. Nunca vuelve a los textos de relleno.
- Se borra `testimonials` de `src/data/content.ts`.
- `AGENTS.md`: la regla de textos en `src/data/` deja de mencionar testimonios. Se agrega que las reseñas vienen de Google en el servidor con `GOOGLE_PLACES_SERVER_KEY`.
- Las variables van en `.env.local` y en el hosting para producción y preview (el repo no tiene `.env.example`).

## Reglas de Google que se cumplen

- Se muestra el nombre del autor como viene y el enlace a su perfil cuando Google lo da.
- Se muestra la atribución a Google y el enlace a la ficha.
- Las reseñas no se guardan en Supabase. Solo vive la caché del servidor, que se vuelve a pedir cada 6 horas.

## Cuota y costo

- La cuota de `GetPlaceRequest per day` del proyecto VALMARTI queda en 2,000. Esa cuota la comparten esta sección y el buscador de direcciones del checkout (`fetchFields`).
- Hay una alerta de presupuesto en Facturación.

## Fuera de alcance

- Mostrar todas las reseñas o elegirlas a mano: pide Google Business Profile API y aprobación de Google.
- Contestar reseñas desde el backoffice.
- Datos estructurados `AggregateRating` para buscadores: Google no los toma de reseñas de terceros en la página propia.

## Pruebas

- `src/test/google-reviews.test.ts`: `parseGoogleReviews` con una respuesta completa, sin `reviews`, reseña sin texto, reseña de 3 estrellas (fuera), texto solo en `originalText` y respuesta de error.
- Local con `next build && next start`: la portada muestra las reseñas reales y el botón a Maps. Sin `GOOGLE_PLACES_SERVER_KEY`, la sección queda con el título y el botón, sin error en la página.
- Resultado del 30 dic 2026: 140 pruebas pasan, `next build` sin errores. Con `next start`, la portada muestra en el HTML «5.0 · 5 reseñas en Google» y las 3 reseñas con texto (Juan Enrique Maldonado, Kaori Productos y JAVIER MARTINEZ); las 2 que son solo estrellas quedan fuera. La prueba sin llave no se corrió de punta a punta: ese camino regresa `null` y muestra el mismo título y botón que se ven mientras cargan las reseñas.
