# Spec 009 — Botón «Mayoreo» en el catálogo

Estado: implementado
Depende de: el catálogo (ver `AGENTS.md`). No cambia la base.

Junto a las líneas del catálogo (Esencias, Colorantes, Materia prima) aparece una cuarta tarjeta, «Mayoreo», que muestra todos los SKU de mayoreo. Se quita el filtro «Tipo de venta» del panel de filtros.

## Objetivo

Hoy el mayoreo se filtra con «Tipo de venta» en el panel. Si el cliente está en una categoría sin mayoreo (por ejemplo, Esencias hidrosolubles) y marca Mayoreo, no aparece nada y parece que no hay mayoreo. El dueño quiere una entrada directa a todo el mayoreo.

## Alcance

- **Tarjeta «Mayoreo»**: va después de las tres líneas, con el mismo diseño y la cuenta de presentaciones de mayoreo. No es una línea; usa el parámetro `sale=wholesale` que ya existe en la URL.
  - Al tocarla, borra los demás filtros (búsqueda, línea, categoría, unidad y precio) y muestra solo los SKU de mayoreo, desde el primer lote. Se conservan la vista (cuadrícula o lista) y el orden.
  - Si ya está activa, tocarla otra vez quita el mayoreo.
  - Con el mayoreo activo, sí se pueden usar la búsqueda, la unidad y el precio.
- **Salir del mayoreo**: tocar una línea, una categoría o «Todas las presentaciones» quita `sale`, para no mezclar una categoría con el mayoreo y mostrar una lista vacía.
- **Panel de filtros**: se quita «Tipo de venta» (Menudeo y Mayoreo), en escritorio y en el panel del celular.
- La etiqueta «Mayoreo» sobre la cuadrícula se queda: muestra que el mayoreo está activo y se cierra con la ×.
- Un enlace viejo con `sale=retail` sigue funcionando; solo deja de haber un control para pedirlo.

## Qué no entra

- Cambiar qué es mayoreo: sigue siendo la marca `mayoreo` de cada SKU en la base.
- Una página propia `/catalogo/mayoreo`.

## Decisiones

1. El dueño pide la tarjeta «Mayoreo» junto a las líneas y quitar «Tipo de venta» (20 dic 2026).
2. Se implementa, se comprueba y pasa a `implementado`, en este índice y en el archivo.
