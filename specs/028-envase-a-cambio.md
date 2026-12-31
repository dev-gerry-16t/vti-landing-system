# Spec 028 — Envase a cambio en el checkout

Estado: implementado en TEST
Depende de: spec 053 de la base (`checkout_save_container_returns`, campos nuevos de `checkout_view`) y la corrección del 048 (recoger en sucursal)

## Objetivo

El precio de lista ya incluye el envase (tambos, ollas y cubetas). Quien recoge en sucursal o recibe con nuestro reparto puede traer sus envases vacíos: en el checkout marca cuántos por partida y el monto a transferir los descuenta antes de IVA.

## Alcance

- `parseCheckout` lee por partida `quoteItemId`, `containerExchange`, `containerName`, `containerPrice`, `taxRate` y `containersReturned`, y en el checkout `containerReturnsAllowed`, `containerCredit` y `containerCreditTax`. Un checkout sin esos campos queda sin cambio.
- `ContainerReturns` (`src/components/checkout/ContainerReturns.tsx`), debajo de la entrega elegida:
  - **entrega que lo permite**: «¿Traes tus envases a cambio?», un contador por partida (de 0 a las piezas), el descuento antes de IVA calculado al momento y «Aplicar al monto», que llama a `checkout_save_container_returns` y vuelve a leer la página;
  - **fletera o guía propia**: una nota de que el precio incluye el envase y que al recoger o con nuestro reparto se descuenta;
  - **comprobante en revisión**: solo lo que marcó, sin editar;
  - siempre: «Si al recibir no traes los envases o vienen dañados, pagas la diferencia ahí: el envase con IVA».
- «Tu pedido»: en las partidas a cambio, «Incluye envase» o «Traes 2 tambos a cambio», y el renglón «Envases a cambio» restado del subtotal, antes de IVA; el IVA que se muestra ya es sobre lo que se lleva (corrección del 31 dic 2026, a pedido del usuario).
- Funciones puras en `src/lib/checkout.ts`: `containerReturnsPayload`, `containerCreditPreview` y `containerWord`.

## Fuera de alcance

- El PDF de la cotización lo genera MicroServicios: la leyenda del envase va en su spec.
- Mis pedidos sigue mostrando el total del pedido, que ya trae el descuento; mostrar los envases a recibir ahí queda para después.

## Pruebas

- `src/test/container-returns.test.ts`: lectura de partidas y descuento, checkout viejo, lo que se manda (solo partidas a cambio, enteros acotados), descuento con IVA (2 tambos y 1 cubeta: $1,000 y $1,160) y nombres de envase.
- Contra `valmarti-test` con `next start`: cotización con 2 tambos, 1 cubeta y 1 olla del N70; al recoger aparece el contador solo en tambo y cubeta. Guardar 2 tambos por la API pública dio descuento $900 + $144 y la página mostró $59,635.60 a transferir.
