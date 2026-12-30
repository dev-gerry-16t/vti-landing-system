# Spec 022 — Cotización pagada muestra su pedido

Estado: implementado en TEST
Depende de: el 019 (checkout), el 020 (Mis pedidos) y el 021 (filtros), y `checkout_view` y `my_order` de la base (specs 043 y 044).

Al abrir una cotización pagada (`/cotizaciones/{código}`) ya no se ofrece pagar ni bajar el PDF: se ve su pedido. El PDF puede no existir cuando se limpien los documentos sin uso.

## Qué cambia

- Si `checkout_view` dice `PAID`, la página muestra:
  - Arriba: «Cotización pagada», el folio y «Su pago está confirmado: es el pedido {folio}». En lugar de «Pagar mi pedido» y «Descargar PDF» va «Volver a cotizar», solo si la cotización es de la cuenta con sesión.
  - Abajo, en lugar del PDF: el detalle del pedido, igual que en Mis pedidos (entrega, envíos y guía, productos, pago, historial y «Ya lo recibí»).
  - Sin sesión, o con una cuenta que no ve el pedido: «Vea su pedido en su cuenta» con «Entrar a mi cuenta», que regresa a esta página. El pedido no se muestra sin sesión.
- El detalle del pedido es un componente común (`OrderDetail`) para Mis pedidos y esta página.
- En Mis cotizaciones, las pagadas solo tienen «Ver» y «Volver a cotizar».
- Vigentes y vencidas no cambian.

## Qué no entra

- Limpiar los PDF sin uso.

## Cómo se comprueba

1. Sin sesión, COT-2026-0021 muestra «Cotización pagada», el folio del pedido y «Entrar a mi cuenta»; no hay PDF ni «Pagar mi pedido».
2. Con la sesión de la cuenta, muestra el detalle de VAL-2026-0002 y «Volver a cotizar».
3. Una cotización vencida sigue mostrando su aviso.
