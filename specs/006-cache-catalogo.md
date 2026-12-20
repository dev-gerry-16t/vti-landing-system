# Spec 006 — Catálogo en caché por 5 minutos

Estado: implementado
Depende de: la lectura de `product_knowledge` del catálogo (ver `AGENTS.md`). No cambia la base.

El catálogo carga más rápido: el servidor guarda los productos publicados 5 minutos, en lugar de pedirlos a Supabase en cada visita.

## Objetivo

Hoy cada visita a `/catalogo`, a una categoría o a la ficha de un SKU trae de Supabase todos los productos publicados (`cache: "no-store"`), y la página muestra «Cargando catálogo…» mientras llegan. El catálogo cambia pocas veces al día, así que puede guardarse un rato.

## Alcance

- `getCatalogProducts()` (`src/lib/catalog-data.ts`) lee los productos publicados desde una función con `"use cache"`:
  - Perfil `catalogo` en `next.config.ts`: `stale` 5 min, `revalidate` 5 min y `expire` 1 h. Cumplidos los 5 minutos, la siguiente visita recibe lo guardado y el servidor lo renueva en segundo plano. Si pasa una hora sin visitas, la siguiente espera la consulta.
  - Etiqueta `catalogo` (`cacheTag`), para poder borrarla a mano más adelante.
  - Lo usan las páginas del catálogo, la ficha del SKU y `/api/buscar`.
- `/api/carrito` sigue leyendo sin caché (`getCatalogProducts({ fresh: true })`): el carrito muestra el precio vigente justo antes de cotizar.
- Un error de Supabase no se guarda. La función con caché lanza el error, `getCatalogProducts` lo convierte en `{ status: "error" }` y llama `connection()`: si pasa durante el build, esa parte se arma en la visita y no queda «No se pudo cargar el catálogo» fijo en la página.

## Qué no entra

- Borrar la caché cuando el backoffice guarda un precio o publica un SKU (`revalidateTag("catalogo")` desde el backoffice). Queda preparado con la etiqueta, para cuando el dueño lo pida.
- Optimizar las imágenes (`next/image`).
- Cambiar el precio de la cotización: la cotización, el carrito y Marti siempre leen el precio vigente de la base.

## Decisiones

1. El dueño acepta que un cambio de precio o de producto tarde hasta 5 minutos en verse en el catálogo (20 dic 2026).
2. El carrito no usa la caché, para que el precio que se ve al cotizar sea el que guarda la base.

## Cómo se comprueba

1. `npm run build` termina sin errores y `/catalogo` y las categorías salen prerenderizadas.
2. Con `npm run start`, abrir `/catalogo` dos veces: la segunda carga ya no muestra «Cargando catálogo…» y no hace consulta a Supabase.
3. `/api/carrito` con un SKU publicado devuelve su precio vigente.
4. `npm run test` y `npm run lint` pasan.

Resultado (20 dic 2026): el build marca `/catalogo`, las 12 categorías y `/api/buscar` como estáticas con revalidación de 5 min y expiración de 1 h. La ficha del SKU queda parcial. `/api/carrito` sigue dinámica. En local, `/catalogo` responde en 0.07 s con `x-nextjs-cache: HIT`, y `/api/carrito` devuelve el precio vigente. Pasan 75 pruebas y el lint.
