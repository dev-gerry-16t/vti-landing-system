# Spec 020 — Mis pedidos

Estado: implementado en TEST
Depende de: el spec 044 de `vti-database-system` (`my_orders`, `my_order`, `confirm_my_order_received` y la Edge Function `my-shipment-label`), el spec 004 (panel del cliente) y el spec 019 (checkout).

«Mis pedidos» del panel del cliente deja de decir «Próximamente»: lista los pedidos de la cuenta y abre su detalle, con su envío y su guía, y el cliente puede avisar que ya lo recibió.

## Qué cambia

- **Lista (`/cliente/pedidos`)** con `my_orders`: folio, fecha, estado, forma de entrega, estado del envío y total. Del más reciente al más viejo. Sin pedidos, un aviso que lleva al catálogo.
- **Detalle (`/cliente/pedidos/{folio}`)** con `my_order` (si no es suyo o no existe: «No encontramos ese pedido»):
  - Estado con su historial y fechas.
  - Partidas, subtotal, IVA, reparto y total, y el pago (fecha, monto y medio).
  - Entrega: quién recoge y la dirección de la sucursal, o quién recibe y el destino.
  - Envíos: fletera, número de guía, costo del flete con «lo pagas a la fletera al recibir», bultos y estado. «Ver guía» pide a `my-shipment-label` una URL firmada y la abre.
  - «Ya lo recibí» cuando el pedido está enviado o el envío en camino (`confirm_my_order_received`).
- **Menú:** «Mis pedidos» pierde la marca «Pronto».
- El checkout pagado (spec 019) lleva aquí. Sin sesión, el proxy manda a entrar y regresa.
- Una cuenta ve un pedido si su persona está ligada, si la cotización es de su cuenta o si el correo de contacto del checkout es el suyo (spec 044 de la base).

## Qué no entra

- Pagos y Facturas siguen en «Próximamente».
- Volver a pedir, cancelar o devolver.
- Entrar con código por WhatsApp.

## Cómo se comprueba

En la landing de test, con una cuenta de valmarti-test:

1. Un pedido confirmado desde el checkout con el correo de la cuenta aparece en la lista.
2. El detalle muestra partidas, pago, entrega e historial.
3. Con guía capturada en el backoffice, «Ver guía» abre la foto.
4. «Ya lo recibí» deja el pedido en Recibido.
5. El folio de otro cliente responde «No encontramos ese pedido».
