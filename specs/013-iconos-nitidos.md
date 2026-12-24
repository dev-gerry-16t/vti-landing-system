# Spec 013 — Íconos nítidos del sitio

Estado: implementado

El sitio declaraba solo `favicon.svg` y traía `src/app/favicon.ico` de 48×48 px. No tenía manifest ni ícono de iPhone. Android y Chrome tomaban el ícono chico y lo estiraban, así que el isotipo se veía pixelado:

- en el ícono del acceso directo en la pantalla de inicio;
- en la pantalla de arranque de ese acceso directo;
- en los mosaicos de sitios frecuentes de Chrome.

Es el mismo arreglo que el spec 022 del backoffice.

## Qué cambia

- El layout raíz declara `favicon.svg` con su tipo y el ícono de iPhone `public/icons/apple-icon-180.png` (180×180, fondo blanco). `favicon.ico` se queda para los navegadores viejos.
- `src/app/manifest.ts`, servido en `/manifest.webmanifest`, con:
  - el nombre corto «VALMARTI»;
  - íconos de 192 y 512 px (`public/icons/icon-192.png` e `icon-512.png`);
  - un ícono `maskable` de 512 px (`public/icons/icon-maskable-512.png`) con margen, para que Android no recorte las esferas al ponerlo en círculo;
  - `display: "browser"`. El acceso directo sigue abriendo Chrome; el sitio no se vuelve app instalada.
- Los PNG se generan desde `public/favicon.svg` con `sharp`, en el lienzo blanco del manual.
- `src/proxy.ts` solo cubre `/cliente`, así que no hay que tocarlo.

## Qué no entra

- Convertir el sitio en app instalable (`display: "standalone"`, modo sin conexión).
- Cambiar la imagen para compartir (`valmarti-og.png`).

## Cómo probar

1. `/manifest.webmanifest`, `/favicon.svg`, `/icons/apple-icon-180.png` e `/icons/icon-512.png` responden 200.
2. El HTML de la portada lleva `<link rel="manifest">`, el ícono SVG y el `apple-touch-icon`.
3. En Android, borrar el acceso directo viejo y volver a agregarlo desde Chrome: el ícono y la pantalla de arranque se ven nítidos. Los mosaicos de Chrome pueden tardar en cambiar, porque Chrome guarda el ícono viejo.
