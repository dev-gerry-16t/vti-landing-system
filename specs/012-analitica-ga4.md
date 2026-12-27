# Spec 012 — Analítica con Google Analytics 4

Estado: implementado
Depende de: nada en la base. Usa la propiedad GA4 «Landing VALMARTI» (ID `G-V0M28LS5LS`).

## Objetivo

El dueño quiere ver el flujo de la landing: de dónde llegan, qué páginas ven y en qué paso se van antes de cotizar. Hoy el sitio no tiene analítica.

## Alcance

- **Etiqueta.** `GoogleAnalytics` de `@next/third-parties` en el layout raíz, con el ID en `site.analytics.gaId`. Solo se carga en compilación de producción (`next build`); `next dev` no manda nada.
- **Vistas de página.** Las mide GA4 solo, también al navegar dentro del sitio (medición mejorada: cambios del historial, scroll, clics a enlaces externos, búsquedas con `?q=`).
- **Eventos propios** (`src/lib/analytics.ts`). Se usan los nombres recomendados de GA4 donde existen, para que salgan en los reportes de comercio sin configurar nada:

| Evento | Cuándo | Datos |
|---|---|---|
| `view_item` | Se muestra la ficha de un SKU, o se cambia de presentación | SKU, nombre, categoría, presentación, precio |
| `add_to_cart` | «Agregar al carrito» en la ficha, la tarjeta o el renglón de la lista | lo mismo, con la cantidad |
| `begin_checkout` | Se abre el modal «Solicitar cotización» | renglones del carrito y total de referencia |
| `generate_lead` | La cotización se guardó (respuesta con folio) | total de referencia, `lead_source: web_carrito` |
| `chat_marti_abierto` | Se abre el chat de Marti | — |
| `whatsapp_click` | Clic en cualquier enlace a `wa.me` del sitio | `boton`: texto o `aria-label` del enlace |

El spec 017 suma `view_item_list` y `select_item` para las listas de productos.

- `whatsapp_click` se mide con un solo escucha de clics en el documento, así cubre todos los enlaces sin tocar cada componente. La página viene en los datos que GA4 ya manda.
- Nunca se mandan datos personales: ni nombre, ni correo, ni WhatsApp, ni el folio.
- **Aviso de privacidad.** Se actualiza la sección de cookies y la de proveedores, y su fecha.

## Qué no entra

- Google Tag Manager y Microsoft Clarity. Se evalúan cuando haya anuncios pagados.
- Aviso o banner de cookies. La analítica se menciona en el aviso de privacidad.
- Medir el panel del cliente o el chat mensaje por mensaje.

## En GA4 (lo hace el dueño)

1. Marcar `generate_lead` como **evento clave** (Administrar → Eventos).
2. Retención de datos a 14 meses.
3. Si TEST corre con `next build` en otro dominio, filtrar por nombre de host en los reportes para ver solo `www.valmarti.com.mx`.

## Decisiones

1. El dueño elige GA4 directo, sin GTM ni Clarity por ahora (23 dic 2026). Crea la propiedad y pasa el ID `G-V0M28LS5LS`.
