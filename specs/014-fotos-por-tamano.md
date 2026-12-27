# Spec 014 — Cada lugar usa la foto de su tamaño

Estado: implementado en la rama TEST (27 dic 2026), sin push
Depende de: el spec 018 del backoffice ([`vti-backoffice-system/specs/018-foto-sku-jpeg.md`](../../vti-backoffice-system/specs/018-foto-sku-jpeg.md)), que genera las tres versiones de la foto del SKU al subirla. Sin él la landing sigue funcionando: una foto subida desde el panel sin sus WebP se muestra con el JPEG. No cambia la base.

Hoy la landing muestra la foto original del SKU en todos lados con `<img>`: en la ficha y también en los cuadros de 48 px del catálogo y el buscador y en los de 64 px del carrito. Una categoría con 20 productos descarga 20 fotos completas solo para miniaturas.

## Qué cambia

- La URL que viaja por el sitio no cambia: `skuImageUrl` sigue armando la del JPEG (`<SKU>.jpg?v=…`) y es la que guardan el carrito, el buscador, la ficha y los metadatos para compartir. Así WhatsApp y otras redes siguen leyendo JPEG y los carritos viejos no se tocan.
- `src/lib/sku-photo.ts` deduce de esa URL la versión de cada tamaño, con el mismo `?v=`:
  - grande: `<SKU>.webp`, 1200 px;
  - chica: `<SKU>_200.webp`, 200 px.
  Si la foto no es `<SKU>.jpg` del bucket `sku-images` (por ejemplo una `.png` vieja de test), se usa tal cual.
- El componente `SkuImage` pide primero la versión y, si no carga, el JPEG. Si tampoco carga, se muestra el ícono como hoy.
- Dónde se usa cada una:
  - Ficha del producto y tarjetas del catálogo (`ProductVisual`): grande.
  - Listado del catálogo (`ProductVisual` con `small`), buscador (`HeaderSearch`) y carrito (`CartPage`): chica, con `loading="lazy"`.

## Qué no entra

- `next/image` ni transformaciones de imagen en el servidor.
- Generar las versiones: eso lo hace el backoffice.
- Fotos de producto que no son del SKU (`product.imagen`).

## Cómo se comprueba

En la landing de test, con un SKU que ya tenga sus tres versiones del spec 018:

Las versiones WebP de las 357 fotos actuales de test ya están en el bucket: se subieron con el script local `Imagenes/scripts/subir_fotos.py --versiones`.

1. En la ficha, la pestaña Red del navegador muestra `<SKU>.webp`.
2. En el listado de su categoría, en el buscador y en el carrito se pide `<SKU>_200.webp` y pesa menos de 30 KB.
3. Al compartir el enlace de la ficha por WhatsApp, la vista previa trae la foto (`<SKU>.jpg`).
4. Si se borra a mano `<SKU>_200.webp` del bucket, el carrito muestra la foto JPEG en lugar del ícono.
5. Un SKU de test con foto vieja `.png` se sigue viendo en todos lados.
6. `npm test` pasa, con casos nuevos en `sku-photo.test.ts` para `.jpg`, para otra extensión y para una imagen fuera del bucket.
