# Landing VALMARTI

Sitio público en Next.js (App Router), TypeScript y Tailwind. Adapta el diseño de `vti-disenobase-design`.

## Reglas

- El número de WhatsApp, el teléfono, la dirección y los enlaces de mapa de la sucursal, y el armado de mensajes viven solo en `src/config/site.ts`. Toda cotización pasa por `quoteUrl()`. El mapa de la sección Sucursal es el insertado oficial de Google (`/maps/embed?pb=…`, sin llave de API); `maps.google.com/maps?output=embed` no carga dentro de la página.
- Los textos y listas de la landing (categorías, aromas, preguntas, pasos) viven en `src/data/`. Los componentes solo los muestran.
- «Lo que dicen nuestros clientes» muestra las reseñas reales de la ficha de Google Maps (spec 029): `getGoogleReviews()` las pide en el servidor a Places API (New) con `GOOGLE_PLACES_SERVER_KEY` y `GOOGLE_PLACE_ID` (sin `NEXT_PUBLIC_`), con caché de 6 horas (perfil `resenas`). Solo se muestran las de 4 o 5 estrellas con texto; el promedio y el total son los reales. Si Google no responde, la sección queda con el título y el enlace a Maps. Nunca se inventan reseñas ni se guardan en la base.
- Las reglas de marca (logotipo, paleta, proporción de color, tipografía y aplicaciones) están resumidas en `../Manual Identidad/MANUAL_DE_MARCA.md`, a partir del manual oficial `1_VALMARTI_Manual_de_Marca_oficial.pdf`. Léelo antes de cambiar colores, logos o tipografía.
- Los colores de marca son tokens en `src/app/globals.css`. El texto sobre naranja usa `primary-deep`; el naranja pequeño usa `accent-ink`.
- Los logos se muestran con `<img>` y no se recolorean. El motivo de esfera de puntos usa `Isotipo` o `DotSphere`.
- La navegación, el pie y el botón de WhatsApp viven en el layout raíz. El encabezado es el mismo en todo el sitio: una barra azul con la marca, el buscador, Entrar y Carrito, y abajo la navegación. El buscador pide una vez `/api/buscar`, un índice ligero de los SKU publicados, y filtra en el navegador; cada resultado abre la ficha del SKU y Buscar abre `/catalogo?q=`. Entrar lleva a `/cliente` y, con sesión, muestra el primer nombre; Carrito lleva a `/carrito`.
- El catálogo lee `product_knowledge` en el servidor, con la llave anónima. Lo guarda 5 minutos con `"use cache"` (perfil `catalogo` en `next.config.ts`, etiqueta `catalogo`, spec 006); `/api/carrito` lee sin caché con `getCatalogProducts({ fresh: true })`. Un error de Supabase no se guarda. Cada tarjeta es un SKU publicado. La línea Envases no se muestra. Los filtros, la búsqueda, el orden, la vista y el lote viven en la URL. Junto a las tres líneas va la tarjeta «Mayoreo» (`sale=wholesale`, spec 009): borra los demás filtros y muestra todos los SKU de mayoreo; elegir una línea o una categoría la quita. No hay filtro «Tipo de venta». La sección «Mayoreo» de la portada muestra un carrusel de hasta 20 SKU de mayoreo con la tarjeta del catálogo (`WholesaleSkus`, spec 010); usa la misma caché y, si el catálogo no carga, no se muestra. Un SKU abre en `/catalogo/{categoría}/{sku}/{slug}`, con el slug guardado de ese SKU. La ficha se muestra en la página, debajo del encabezado azul y de las etiquetas de filtro y arriba de la cuadrícula, no en un modal, para que su contenido llegue en el HTML del servidor; muestra las demás presentaciones del mismo producto. Una etiqueta con el nombre del producto, junto a las de filtro, cierra la ficha. Los links a un SKU llevan los filtros de la URL, y cambiar un filtro con la ficha abierta solo cambia la cuadrícula. Cambiar de presentación actualiza esa dirección en el navegador, sin volver a cargar la ficha. La dirección canónica del SKU no lleva filtros. Debajo del precio, la guía publicada se abre en Qué es, Para qué sirve, Cómo se usa y Cómo se vende. Dosis, precauciones y rendimiento no se muestran. Al compartir un enlace, la vista previa usa la foto de ese SKU; si no hay foto, usa el logo de VALMARTI.
- Envase a cambio: si el cliente trae su tambo, olla o porrón a la sucursal, paga solo el producto. Se anuncia en Mayoreo, en la sección Sucursal y en Preguntas frecuentes.
- Los cambios que agregan una operación nueva se documentan en `specs/` (índice en `specs/README.md`) antes del código; los de base viven en `vti-database-system/specs`.
- La ficha agrega la presentación al carrito; «Cotizar por WhatsApp» queda como opción secundaria. La tarjeta agrega 1 pieza de su SKU y el renglón de la lista agrega la cantidad escrita, con `AddToCartButton`, sin salir del catálogo (spec 007). El carrito vive en `localStorage` (`valmarti.carrito.v1`) con las reglas de `src/lib/cart.ts`: un renglón por SKU, cantidades enteras de 1 a 999. `/carrito` revisa precios con `POST /api/carrito`. «Solicitar cotización» abre el modal del spec 002, que manda SKU y cantidades a la Edge Function `web-quote` (el precio sale de la base) y vacía el carrito al terminar; «O cotiza por WhatsApp» queda como enlace. «Continuar a compra» no se muestra hasta que existan pedidos.
- Cuenta del cliente (spec 003): sin contraseñas. Entra con el botón directo de Google (`signInWithIdToken`, sin redirección; `/auth/callback` queda de respaldo) o con un código por correo que manda la Edge Function `access-code` de la base (Turnstile incluido) y valida `verifyOtp`; el enlace del correo entra por `/auth/confirm` (la plantilla de acceso hoy solo lleva el código). `src/proxy.ts` solo cubre `/cliente`. Toda redirección después de entrar pasa por `safeNext`. La landing solo usa la llave pública de Supabase.
- Panel del cliente (spec 004): `src/app/cliente/(panel)/` (Resumen, Mis cotizaciones, Mi cuenta; Pedidos, Pagos y Facturas dicen «Próximamente» sin datos de ejemplo). Lee en el servidor con la sesión de las cookies y las funciones `my_*` de la base (`src/lib/client-data.ts`, solo servidor); nunca consultes tablas directo. «Volver a cotizar» toma SKU y cantidad de `my_quote_items` y el precio vigente de `/api/carrito`. Mi cuenta guarda con `update_my_customer` y copia los datos a `user_metadata`, igual que el modal de cotizar.
- La cotización pública vive en `/cotizaciones/{código}` (spec 005), con el `public_code`, nunca el id ni el folio. Lee Microservicios solo en el servidor con `SWS_API_URL`, `SWS_API_KEY` y `SWS_TENANT_ID` (sin `NEXT_PUBLIC_`).
- El aviso de privacidad vive en `/aviso-de-privacidad`, con su texto en `src/data/privacy.ts`. El responsable de los datos (hoy una persona física con actividad empresarial) está en `site.legal`. Si el sitio empieza a recabar datos nuevos (cuentas, carrito, pagos, analítica), actualiza el aviso y su fecha.
- Analítica (spec 012): Google Analytics 4 con el ID en `site.analytics.gaId`, cargado en el layout raíz por `Analytics` solo en compilación de producción. Los eventos pasan por `src/lib/analytics.ts` y nunca llevan datos personales. Los clics a `wa.me` se miden con un solo escucha en el documento.
- El panel de administración de demostración no forma parte de este sitio. La administración real es el backoffice.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
