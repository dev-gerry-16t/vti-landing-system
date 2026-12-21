# Spec 007 — Agregar al carrito desde el catálogo

Estado: implementado
Depende de: el carrito del spec 001. No cambia la base.

El cliente agrega un SKU al carrito desde la tarjeta o desde el renglón de la vista de lista, sin abrir la ficha y sin salir del catálogo.

## Objetivo

Hoy el botón de la tarjeta dice «Cotizar» y solo abre la ficha. En la vista de lista, «Cotizar» abre WhatsApp. El carrito ya cotiza con el precio de la base (spec 002), así que el botón principal del catálogo debe llevar al carrito, igual que la ficha.

## Alcance

- Un botón compartido, `AddToCartButton` (`src/components/catalog/AddToCartButton.tsx`), agrega el SKU con `cart.add`. Guarda el mismo renglón que la ficha: nombre, presentación, categoría, precio, imagen y la dirección canónica del SKU.
- Al agregar, el botón dice «Agregado» con una palomita durante 2 segundos. Un aviso `aria-live` lee «Agregaste N piezas de {producto} al carrito». El contador del encabezado se actualiza solo.
- **Tarjeta (`ProductCard`)**: «Cotizar» cambia a «Agregar al carrito». Agrega 1 pieza del SKU que muestra la tarjeta (el de menor precio entre los visibles). La foto y el nombre siguen abriendo la ficha.
- **Renglón de la lista (`ProductRow`)**: «Cotizar» por WhatsApp cambia a «Agregar», con el ícono del carrito. Agrega la cantidad escrita en el renglón, de 1 a 999 (`cartQuantity`).
- Agregar otra vez el mismo SKU suma la cantidad, como en la ficha (`addItem`).

## Qué no entra

- WhatsApp no se quita del sitio: sigue en la ficha («Cotizar por WhatsApp»), en el botón flotante, en el encabezado, en el carrito y en «¿No encuentras lo que buscas?» del catálogo.
- No se abre el carrito ni un panel lateral al agregar.

## Decisiones

1. El dueño aprueba cambiar «Cotizar» por «Agregar al carrito» en la tarjeta y en la vista de lista (20 dic 2026).
2. En el renglón el texto es «Agregar», porque la columna es angosta; el nombre accesible es «Agregar {producto} al carrito».
3. Se implementa, se comprueba y pasa a `implementado`, en este índice y en el archivo.
