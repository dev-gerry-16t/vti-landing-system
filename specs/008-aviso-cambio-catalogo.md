# Spec 008 — El catálogo se actualiza al guardar en el backoffice

Estado: implementado (TEST y producción); el aviso desde la base es el spec 052 de vti-database-system
Depende de: la caché del catálogo (spec 006). Necesita un spec de base en `vti-database-system/specs`.

Cuando el backoffice cambia un precio, publica o despublica un SKU, o edita la guía de un producto, la landing borra la caché del catálogo. El cambio se ve en la siguiente visita, sin esperar los 5 minutos.

## Objetivo

Desde el spec 006 el catálogo se guarda 5 minutos en el servidor. Un precio nuevo puede tardar hasta 5 minutos en verse en el catálogo y en la ficha. El carrito y la cotización no tienen este problema: leen el precio de la base al momento.

## Propuesta

1. **Landing:** una ruta `POST /api/revalidar` que pide un secreto (`REVALIDATE_SECRET`, en Vercel) y llama `revalidateTag("catalogo")`. Sin el secreto responde 401 y no borra nada. Antes de escribir la ruta, revisar la firma de `revalidateTag` en Next 16.5, porque el borrado debe ser inmediato.
2. **Base (recomendado):** un trigger por sentencia en las tablas que alimentan `product_knowledge` (`products`, `skus`, `sku_prices` y `category_guides`, más las de fotos y estados si aplican). El trigger llama la ruta con `pg_net` y manda el secreto. El secreto se guarda en Vault, no en el código.
   - Ventaja: avisa de cualquier cambio, venga del backoffice, de SQL o de una importación.
   - Alternativa: que el backoffice llame la ruta después de guardar en `product-editor.tsx`. Es más simple, pero no avisa de los cambios hechos fuera del backoffice.
3. Si el aviso falla, la caché de 5 minutos queda como respaldo. Nada se rompe; el cambio solo tarda más en verse.

## Decisiones

1. Avisa la base, con el trigger y `pg_net`, no el backoffice (dueño, 20 dic 2026).
2. Por ahora la caché sigue en 5 minutos. Cuando el aviso funcione, se alarga a 1 hora (perfil `catalogo` en `next.config.ts`; dueño, 20 dic 2026).

## Qué no entra

- Las fotos y su optimización.
- El carrito, la cotización y Marti: ya leen el precio vigente.

## Implementación (29 dic 2026)

- `src/app/api/revalidar/route.ts`: `POST` con `Authorization: Bearer <REVALIDATE_SECRET>` llama `revalidateTag("catalogo", { expire: 0 })` (Next 16.5: desde fuera de una Server Action, `expire: 0` borra al momento). Sin secreto o con otro: 401. GET: 405.
- `src/lib/revalidate.ts`: compara el secreto con `timingSafeEqual` sobre sus hashes; un secreto ausente o de menos de 32 caracteres no deja pasar a nadie.
- Pruebas en `src/test/revalidate.test.ts`; probado con `next start`: 401, 401, 200 y 405.
- Probado de punta a punta en TEST el 29 dic 2026: un precio guardado en el backoffice llegó como aviso (200) y se vio al recargar el catálogo.
- Perfil `catalogo` subido a 1 hora (`revalidate: 3600`, `expire: 86400`), como decidió el dueño. `stale: 300` es lo que el navegador reusa sin preguntar.
- En producción el 29 dic 2026: spec 052 en la base de prod, Vault con la URL de www (sin bypass), `REVALIDATE_SECRET` en Vercel Production y la ruta desde el merge #24. Un precio guardado en el backoffice de prod llegó como aviso (200).

