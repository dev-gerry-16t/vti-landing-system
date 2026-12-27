# Spec 015 — El buscador del catálogo busca en todo el catálogo

Estado: implementado en la rama TEST (27 dic 2026), sin push
Depende de: el buscador del encabezado y el spec 011. No cambia la base.

## Objetivo

Dentro de una categoría, el buscador de la página («Busca por producto, aroma o clave…») solo buscaba en esa categoría y con los filtros puestos. El del encabezado busca en todo el catálogo. El cliente ve dos buscadores que responden distinto. El dueño pide que el de abajo haga lo mismo que el de arriba.

## Qué cambia

- El buscador de la página es el mismo componente que el del encabezado (`HeaderSearch` con `variant="catalog"`):
  - Al escribir dos letras sugiere productos de todo el catálogo, con foto, categoría, presentación y precio.
  - Con flechas y Enter se abre una sugerencia.
  - «Buscar», Enter sin sugerencia elegida o «Ver todos los resultados» abren `/catalogo?q=…` sin categoría ni filtros. Se conservan la vista (tarjetas o lista) y el orden.
- Conserva su tamaño, su borde y su texto de ayuda. Muestra la búsqueda vigente (`q`) al cargar.
- La «x» y Enter con la caja vacía quitan la búsqueda vigente.
- La lista de abajo ya no se filtra letra por letra: cambia al buscar.
- Su nombre accesible es «Buscar en todo el catálogo», para distinguirlo del encabezado.

## Qué se pierde

Buscar solo dentro de una categoría escribiendo en esa caja. Se puede hacer al revés: buscar y luego elegir la categoría en los filtros, que conservan la búsqueda. El aviso del spec 011 sigue igual cuando una categoría o un filtro esconde lo buscado.

## Cómo se comprueba

1. En `/catalogo/aditivos-y-acabados`, escribir «abri» en el buscador de la página: aparecen sugerencias de todo el catálogo.
2. Presionar Buscar: se abre `/catalogo?q=abri` con todas las presentaciones que coinciden, sin la píldora de categoría.
3. En vista de lista, la búsqueda conserva `view=list`.
4. En la página de resultados, la «x» del buscador quita la búsqueda y la lista vuelve completa.
5. `npm test`, `tsc` y `eslint` pasan.

## Decisiones

1. El dueño lo pide el 27 dic 2026 («que el buscador de abajo haga la misma función del de arriba, para que busque de manera general»). Esto cambia lo que el spec 011 dejaba fuera: «quitar la categoría al escribir».
