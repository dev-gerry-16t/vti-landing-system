# VALMARTI · Landing

Sitio público de VALMARTI en Next.js: landing y catálogo adaptados desde `vti-disenobase-design`.

## Desarrollo

```sh
npm install
npm run dev
```

La landing corre en [http://localhost:3001](http://localhost:3001). El backoffice usa el puerto 3000.

## Scripts

- `npm run dev` — servidor local
- `npm run build` — compilación de producción
- `npm run test` — pruebas de catálogo y WhatsApp
- `npm run catalog` — regenera `src/data/valmarti-products-2026.json` desde el CSV oficial

## Rutas

- `/` — landing
- `/catalogo` — catálogo completo
- `/catalogo/[categoria]` — catálogo filtrado por categoría
- `/catalogo/[categoria]/[sku]/[slug]` — ficha de un SKU, arriba del catálogo de su categoría

Las cotizaciones se arman en WhatsApp. El número y el mensaje viven en `src/config/site.ts`.
