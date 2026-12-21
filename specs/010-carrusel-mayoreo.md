# Spec 010 — Carrusel de mayoreo en la portada

Estado: implementado
Depende de: la caché del catálogo (spec 006) y la tarjeta «Mayoreo» (spec 009). No cambia la base.

En la sección «Mayoreo» de la portada (`/#mayoreo`) aparece un carrusel con los SKU de mayoreo publicados.

## Alcance

- La portada lee el catálogo con `getCatalogProducts()`, la misma caché de 5 minutos del catálogo. Toma los SKU con `mayoreo`, en el orden destacado del catálogo (`getProducts` con `sale=wholesale`), hasta 20.
- El carrusel va dentro de la sección «Mayoreo», debajo de las tarjetas Menudeo y Mayoreo y arriba del aviso de envases.
  - Cada SKU se muestra con la misma tarjeta del catálogo (`ProductCard`): foto, nombre, presentación y precio. La foto y el nombre abren la ficha. Todas las tarjetas tienen la misma altura.
  - El botón de la tarjeta dice «Ver más» y abre el catálogo con el mayoreo activo (`/catalogo?sale=wholesale`), en lugar de «Agregar al carrito».
  - Botones de anterior y siguiente, igual que «Aromas favoritos», y se puede arrastrar.
  - Debajo, el enlace «Ver todo el mayoreo en el catálogo» abre `/catalogo?sale=wholesale`.
- Si el catálogo no carga o no hay SKU de mayoreo, el carrusel no se muestra y el resto de la sección queda igual.
- La portada sigue siendo estática: el carrusel se renueva con la caché del catálogo.

## Qué no entra

- Cambiar los textos de la sección ni el botón de la lista de precios por WhatsApp.

## Decisiones

1. El dueño pide el carrusel de SKU de mayoreo en `/#mayoreo` (20 dic 2026).
2. Se muestran hasta 20 SKU; el resto está a un clic en el catálogo.
3. Tarjetas de la misma altura y botón «Ver más» al catálogo con el mayoreo activo (dueño, 20 dic 2026).
4. Se implementa, se comprueba y pasa a `implementado`, en este índice y en el archivo.
