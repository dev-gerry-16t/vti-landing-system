# Spec 017 — GA4: qué productos se ven en las listas y desde dónde se abren

Estado: implementado en la rama TEST (27 dic 2026), sin push
Depende de: el spec 012 (GA4). No cambia la base.

## Objetivo

Hoy GA4 sabe qué fichas se abren (`view_item`), pero no qué productos se vieron en una lista ni desde dónde llegó el cliente a la ficha. Con esto se sabe, por ejemplo, si la tarjeta «Precios de hoy» del hero (spec 016) atrae clics.

## Qué cambia

Dos eventos recomendados de GA4, que salen en el reporte de comercio sin configurar nada:

| Evento | Cuándo | Datos |
|---|---|---|
| `view_item_list` | Una lista de productos entra en pantalla. Se manda una vez por cada conjunto distinto de productos: si cambian la categoría, la búsqueda o los filtros, se vuelve a mandar | `item_list_id`, `item_list_name` y hasta 24 productos con su posición (`index`) |
| `select_item` | El cliente toca un producto de una lista para abrir su ficha | la lista y el producto con su posición |

Listas (`PRODUCT_LISTS` en `src/lib/analytics.ts`):

| `item_list_id` | `item_list_name` | `view_item_list` | `select_item` |
|---|---|---|---|
| `catalogo` | Catálogo | al llegar a la lista de resultados | tarjeta (foto o nombre) y renglón de la lista |
| `hero` | Precios de hoy (portada) | la primera vez que se abre la tarjeta en la visita | cada renglón |
| `mayoreo_portada` | Mayoreo (portada) | cuando el carrusel entra en pantalla | cada tarjeta |
| `buscador` | Buscador del encabezado | no (cambia con cada letra) | cada sugerencia |
| `buscador_catalogo` | Buscador del catálogo | no | cada sugerencia |

- Cada producto va con `item_id` (SKU), `item_name`, `item_category`, `item_variant` (presentación) y `price`, igual que en el spec 012.
- Sin datos personales, como en el spec 012.
- `view_item_list` usa `IntersectionObserver` (`useListView` en `src/lib/use-list-view.ts`), así que no cuenta las listas que el cliente nunca vio.

## Qué no entra

- `view_item_list` de las sugerencias del buscador.
- Medir «Agregar al carrito» por lista: `add_to_cart` sigue como en el spec 012.

## Cómo se comprueba

GA4 solo se carga con `next build`. En `next dev` no se manda nada.

1. Con la versión compilada y DebugView de GA4 abierto, entrar a una categoría: llega `view_item_list` con `item_list_id: catalogo`.
2. Tocar una tarjeta: llega `select_item` con su `index` y luego `view_item`.
3. Esperar la tarjeta del hero: llega un `view_item_list` con `hero`, y solo uno en la visita. Tocar un renglón manda `select_item` con `hero`.
4. Bajar hasta el carrusel de mayoreo: llega `view_item_list` con `mayoreo_portada`.
5. Elegir una sugerencia en cada buscador: `select_item` con `buscador` o `buscador_catalogo`.
6. `npm test` pasa, con los casos nuevos en `analytics.test.ts`.

## Decisiones

1. El dueño lo pide el 27 dic 2026, después del spec 016.
