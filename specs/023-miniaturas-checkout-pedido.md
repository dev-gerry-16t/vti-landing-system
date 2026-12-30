# Spec 023 — Miniaturas en el checkout y en el pedido

Estado: implementado en TEST
Depende de: el spec 046 de `vti-database-system` (SKU en las partidas), el 014 (fotos de SKU), el 019 (checkout) y el 020 (Mis pedidos).

Cada producto del checkout y del detalle del pedido lleva su foto pequeña, como en el carrito.

## Qué cambia

- «Tu pedido» en `/checkout/{código}` y la lista de productos del detalle del pedido (Mis pedidos y cotización pagada) muestran la miniatura de 200 px de cada SKU.
- La foto sale del catálogo publicado (caché de 5 minutos) por el SKU de la partida: la de la presentación, o la del producto. Si no hay foto o no carga, va el ícono del matraz.
- Componente común `SkuThumb`.

## Qué no entra

- Cambiar el carrito, que ya tenía su miniatura.

## Cómo se comprueba

1. El checkout de COT-2026-0025 muestra las fotos de EH-0001-1LTS y MA-0283-25KG.
2. Un SKU sin foto muestra el ícono.
