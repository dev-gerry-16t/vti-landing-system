# Landing VALMARTI

Sitio público en Next.js (App Router), TypeScript y Tailwind. Adapta el diseño de `vti-disenobase-design`.

## Reglas

- El número de WhatsApp, el teléfono y el armado de mensajes viven solo en `src/config/site.ts`. Toda cotización pasa por `quoteUrl()`.
- Los textos y listas de la landing (categorías, aromas, preguntas, pasos, testimonios) viven en `src/data/`. Los componentes solo los muestran.
- Los colores de marca son tokens en `src/app/globals.css`. El texto sobre naranja usa `primary-deep`; el naranja pequeño usa `accent-ink`.
- Los logos se muestran con `<img>` y no se recolorean. El motivo de esfera de puntos usa `Isotipo` o `DotSphere`.
- La navegación, el pie y el botón de WhatsApp viven en el layout raíz. El catálogo usa el encabezado compacto.
- El catálogo lee `product_knowledge` en el servidor, con la llave anónima. Cada tarjeta es un SKU publicado. La línea Envases no se muestra. Los filtros, la búsqueda, el orden, la vista y el lote viven en la URL. Un SKU abre en `/catalogo/{categoría}/{sku}/{slug}`, con el slug guardado de ese SKU. La ficha se muestra en la página, debajo del encabezado azul y de las etiquetas de filtro y arriba de la cuadrícula, no en un modal, para que su contenido llegue en el HTML del servidor; muestra las demás presentaciones del mismo producto. Una etiqueta con el nombre del producto, junto a las de filtro, cierra la ficha. Los links a un SKU llevan los filtros de la URL, y cambiar un filtro con la ficha abierta solo cambia la cuadrícula. Cambiar de presentación actualiza esa dirección en el navegador, sin volver a cargar la ficha. La dirección canónica del SKU no lleva filtros. Debajo del precio, la guía publicada se abre en Qué es, Para qué sirve, Cómo se usa y Cómo se vende. Dosis, precauciones y rendimiento no se muestran. Al compartir un enlace, la vista previa usa la foto de ese SKU; si no hay foto, usa el logo de VALMARTI.
- Elegir una presentación abre una cotización por WhatsApp. El carrito y el checkout quedan para una fase posterior.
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
