# Spec 016 — La esfera del hero se convierte en lista de precios

Estado: implementado en la rama TEST (27 dic 2026), sin push
Depende de: la caché del catálogo (spec 006) y las miniaturas del spec 014. No cambia la base.

## Objetivo

Que el cliente vea desde el hero qué vende VALMARTI y a qué precio, sin bajar al catálogo.

## Qué cambia

- La esfera de puntos del hero se ve 3 segundos (antes 5; cambio del 27 dic 2026). Luego se encoge y gira hacia el centro y en su lugar se abre una tarjeta «Precios de hoy» con 5 productos. A los 10 segundos la tarjeta se cierra y vuelve la esfera, en ciclo.
- Mientras el cursor o el foco del teclado están sobre la tarjeta, la tarjeta se queda.
- Cada renglón lleva miniatura (`<SKU>_200.webp`), nombre, presentación, la marca «Mayoreo» cuando aplica y el precio antes de IVA. El renglón abre la ficha del SKU. Abajo, «Ver catálogo completo» abre `/catalogo`.
- Los productos se eligen por SKU en `heroPicks` (`src/data/content.ts`): 3 de menudeo y 2 de mayoreo.
  - Lavanda 1 L (EH-0109-1LTS)
  - Azul 1 kg (CP-0265-1KG)
  - Lauril Less 28% 1 L (MT-0306-1LTS)
  - Emulsión de Silicón, cubeta 20 kg (MU-0298-20KG)
  - Alcohol Etílico de Caña, tambo 200 L (MS-0287-200LTS)
- Precio, foto y presentación salen del catálogo publicado con su caché de 5 minutos (`HeroPicks`, en el servidor). Un SKU que deje de estar publicado se salta. Con menos de 3, o si el catálogo no carga, queda solo la esfera.
- Con movimiento reducido en el sistema se muestra la tarjeta fija, sin animación.

## Qué no entra

- «Lo más vendido» con datos reales de pedidos o cotizaciones. Hoy hay pocos datos.
- Elegir los productos desde el backoffice: por ahora se cambian en `heroPicks`.
- Arreglar la lista `featuredIds` del catálogo, que apunta a claves viejas (`ESH-109`, `MP-033`…). Por eso el orden «Destacados» del catálogo queda alfabético.

## Cómo se comprueba

1. En la portada, a los 3 s la esfera se convierte en la tarjeta con 5 renglones, que entran uno tras otro. A los 10 s vuelve la esfera.
2. Con el cursor sobre la tarjeta, la tarjeta no se va. Al quitarlo, se va a los 10 s.
3. Cada renglón abre la ficha de su SKU. Las fotos que se piden son `_200.webp`.
4. En un celular la tarjeta cabe en el lugar de la esfera.
5. Con «reducir movimiento» activado, la tarjeta aparece fija.
6. `npm test` pasa, con `hero-picks.test.ts`.

## Decisiones

1. El dueño pide el efecto el 27 dic 2026 y elige la mezcla de destacados y mayoreo.
