# Spec 019 — Checkout

Estado: implementado en TEST
Depende de: los specs 004, 043 y 044 de `vti-database-system` (entrega, checkout, intentos de pago y correo de contacto) y el spec 024 del backoffice (Pagos por revisar).

El cliente abre `/checkout/{código}` desde el link o el QR de su cotización, elige cómo recibe su pedido, ve los datos para transferir y sube su comprobante. La URL no cambia nunca: lo que muestra depende del estado.

## Qué cambia

- **Página `/checkout/{public_code}`**, `noindex`, leída en el servidor con `checkout_view` (llave pública, sin sesión). Según `state`:
  - `NOT_FOUND`, `CANCELLED`, `UNAVAILABLE`: aviso con WhatsApp.
  - `PAID`: «Tu pago está confirmado», el folio del pedido y «Ver mi pedido», que lleva a `/cliente/pedidos/{folio}` (pide sesión, spec 020). No muestra más datos.
  - `OPEN`, `REJECTED`, `EXPIRED`, `IN_REVIEW`: el checkout en tres pasos.
- **Paso 1 · Tu pedido:** partidas, subtotal, IVA y total de la cotización, y su vigencia.
- **Paso 2 · Entrega:** las formas de `fulfillment_options`.
  - Recoger: quién recoge, con la dirección y el horario de la sucursal (`site.ts`).
  - Reparto propio: quién recibe, teléfono, calle, CP, municipio, estado y referencias. Al escribir el CP pregunta a `geocode-postal-code` (con el código del checkout) si llega el reparto. Si cobra reparto, dice el monto con IVA.
  - Fletera: ocurre o domicilio, con los mismos datos; la calle es opcional en ocurre. Aclara que el flete se paga a la fletera al recibir. «Quiero saber el precio del flete» llama a `checkout_request_freight_quote`, y los precios que capture el personal se ven aquí.
  - Correo opcional: «Para ver tu pedido en tu cuenta y recibir avisos» (spec 044).
  - Guarda con `checkout_save_fulfillment`. El error de la base se muestra junto al botón.
- **Paso 3 · Pago:** se abre cuando la entrega está guardada.
  - Monto a transferir (`amount_due`), banco, titular, cuenta y CLABE, con botón de copiar.
  - Comprobante: archivo (JPG, PNG o PDF de hasta 10 MB), monto transferido y fecha, opcionales. Se manda a la Edge Function `checkout-proof` como formulario.
- **En revisión:** «Recibimos tu comprobante», la fecha, la entrega elegida y los precios de flete. Ya no deja cambiar la entrega ni subir otro.
- **Rechazado:** el motivo arriba, y deja cambiar la entrega y subir otro comprobante.
- **Vencida:** dice hasta cuándo valió. Si pagó antes, deja subir el comprobante con la fecha de su transferencia (obligatoria). Si no, ofrece WhatsApp y volver a cotizar.
- **Cotización pública (`/cotizaciones/{código}`):** si está vigente, suma «Pagar mi pedido», que abre el checkout. El texto «el pedido se confirma con un asesor» cambia a «paga por transferencia y sube tu comprobante».
- **Analítica:** `begin_checkout` al guardar la entrega y `add_payment_info` al subir el comprobante, sin datos personales.

## Qué no entra

- Pago con tarjeta o pasarela (spec 041 de la base, en pausa).
- El QR en el PDF de la cotización (va en la generación del PDF).
- Avisos por WhatsApp o correo.

## Cómo se comprueba

En la landing de test, con una cotización vigente de valmarti-test:

1. `/cotizaciones/{código}` muestra «Pagar mi pedido» y abre el checkout.
2. Recoger guarda y abre el paso de pago con el total de la cotización.
3. Fletera ocurre sin calle guarda; domicilio sin calle muestra el error de la base.
4. Con reparto por radio, un CP lejano dice que no llega.
5. Subir el comprobante deja la página en «Recibimos tu comprobante» y aparece en Pagos del backoffice.
6. Rechazado desde el backoffice: el checkout muestra el motivo y deja subir otro.
7. Confirmado desde el backoffice: el checkout muestra el folio del pedido y «Ver mi pedido».
8. Un código que no existe muestra el aviso.

## Nota (29 dic 2026)

Al elegir el reparto de VALMARTI, arriba del formulario aparece «Solo para direcciones a no más de {radio} km de nuestra sucursal. Al escribir tu código postal te decimos si llegamos.». El radio sale de `fulfillment_options` (spec 047 de la base), que también cambió los textos de las formas: «Recoge en sucursal» y «Te lo llevamos a tu domicilio».
