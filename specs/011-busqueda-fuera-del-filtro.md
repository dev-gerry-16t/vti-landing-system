# Spec 011 — Búsqueda que avisa cuando un filtro esconde el producto

Estado: implementado
Depende de: el catálogo (ver `AGENTS.md`). No cambia la base.

## Objetivo

El cliente está en Esencias hidrosolubles, busca «suavizante» y ve «No encontramos ese producto.». El producto sí existe, en Materia prima. El cliente no nota la categoría y cree que no lo vendemos.

## Alcance

- **Cero resultados con un filtro, pero sí en otra parte.** Si la búsqueda no encuentra nada con la categoría o los filtros, se repite con el mismo texto en todo el catálogo, sin filtros. Si ahí sí hay resultados, el aviso cambia:
  - Título: «“suaviza” no está en Esencias hidrosolubles». Si hay varios filtros, dice «con los filtros que elegiste».
  - Texto: «Sí lo tenemos: encontramos N presentaciones en otras partes del catálogo.».
  - Una píldora por categoría con su cuenta, de la que tiene más a la que tiene menos. Cada píldora abre esa categoría con la misma búsqueda.
  - Botón «Ver los N resultados»: conserva la búsqueda, la vista y el orden, y quita la categoría y los filtros.
- **Cero resultados en todo el catálogo.** Se queda el aviso de siempre, con «Limpiar filtros» y «Preguntar por WhatsApp».
- **Contador.** Dice dónde se busca: «185 presentaciones en Esencias hidrosolubles», «41 presentaciones en Mayoreo», o «… con los filtros que elegiste». Antes solo mostraba la línea.
- La búsqueda en todo el catálogo usa las mismas reglas que la normal: nombre y clave, sin acentos ni mayúsculas (`searchElsewhere` en `src/lib/catalog.ts`). Se hace en el navegador con el catálogo ya cargado y no consulta la base.

## Qué no entra

- Quitar la categoría en automático al escribir. Rompe el caso de quien busca «lavanda» solo dentro de hidrosolubles.
- Buscar por sinónimos o por descripción.

## Decisiones

1. El dueño ve el problema con «suaviza» dentro de Esencias hidrosolubles y pide implementarlo para verlo funcionar (20 dic 2026).
2. Se implementa, se comprueba y pasa a `implementado`, en este índice y en el archivo.
