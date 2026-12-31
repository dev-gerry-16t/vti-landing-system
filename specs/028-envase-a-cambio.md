# Spec 028 — Envase a cambio en el checkout

Estado: implementado en TEST
Depende de: spec 053 de la base (`checkout_save_container_returns`, campos nuevos de `checkout_view`) y la corrección del 048 (recoger en sucursal)

## Objetivo

El precio de lista ya incluye el envase (tambos, ollas y cubetas). Quien recoge en sucursal o recibe con nuestro reparto puede traer sus envases vacíos: en el checkout marca cuántos por partida y el monto a transferir los descuenta antes de IVA.

## Alcance

- `parseCheckout` lee por partida `quoteItemId`, `containerExchange`, `containerName`, `containerPrice`, `taxRate` y `containersReturned`, y en el checkout `containerReturnsAllowed`, `containerCredit` y `containerCreditTax`. Un checkout sin esos campos queda sin cambio.
- `ContainerReturns` (`src/components/checkout/ContainerReturns.tsx`), debajo de la entrega elegida. Diseño pulido el 31 dic 2026 a partir de la propuesta del usuario:
  - encabezado «Trae tus envases y paga menos»: «Tu pedido incluye N envases nuevos. Si ya tienes los tuyos, tráelos a la sucursal» (al recoger) o «entrégaselos al repartidor al recibir tu pedido» (reparto propio);
  - **un solo envase posible**: una casilla «Sí, llevaré mi porrón de 25 litros», con el ahorro;
  - **más de uno**: «¿Llevarás tus envases vacíos?» con «No, necesito envases nuevos» (de entrada), «Sí, llevaré todos mis envases» (con el ahorro máximo) y «Solo llevaré algunos»; con sí o algunos aparece cada envase con su dibujo, «Necesitas N · producto», «Ahorra $X por envase», «Llevarás tu propio envase / Recibirás un envase nuevo», y una casilla (1 pieza) o un contador (varias);
  - resumen: «Envases que llevarás: 2 de 3», «Envases nuevos que pagarás: 1» y «Tu ahorro, antes de IVA» (todos los ahorros de la tarjeta van sin IVA, como «Envases a cambio» en «Tu pedido»; 31 dic 2026);
  - **cada respuesta se guarda sola** medio segundo después del último clic (`checkout_save_container_returns`, solo cuenta la última llamada) y la página vuelve a leer el monto; no hay botón;
  - el monto y el desglose no se repiten en la tarjeta: van en el paso 2 y en «Tu pedido»;
  - **fletera o guía propia**: una nota de que el pedido incluye los envases y que al recoger o con nuestro reparto se descuentan;
  - **comprobante en revisión**: solo lo que marcó y el ahorro;
  - siempre: «Recuerda traer tus envases vacíos, compatibles y en buen estado. De lo contrario, pagarás la diferencia al recoger/recibir».
- `ContainerArt`: dibujo sencillo de porrón, tambo, olla y cubeta con los colores de la marca (no hay fotos de los envases).
- «Tu pedido»: cada producto muestra su importe antes de IVA (`lineSubtotal`), para que los renglones sumen el subtotal (31 dic 2026). En las partidas a cambio, «Incluye envase» o «Traes 2 tambos a cambio», y el renglón «Envases a cambio» restado del subtotal, antes de IVA; el IVA que se muestra ya es sobre lo que se lleva (corrección del 31 dic 2026, a pedido del usuario).
- Funciones puras en `src/lib/checkout.ts`: `containerReturnsPayload`, `containerCreditPreview`, `containerWord`, `containerKind`, `containerLabel`, `containerModeOf` y `countsForMode`.

- «Monto que transferiste» sigue al monto a transferir cuando cambian los envases o la entrega, hasta que el cliente escribe otro (antes se quedaba con el monto con el que abrió la página; 31 dic 2026).

## Pendiente de preguntar

- La tarjeta nombra el envase con su nombre del catálogo («Cubeta de 19 kg») y «Tu pedido» con la presentación («Cubeta 20 kg»). Propuesta: nombrar el envase solo por su tipo y tomar el tamaño de la presentación. Se deja así por ahora (31 dic 2026).

## Fuera de alcance

- El PDF de la cotización lo genera MicroServicios: la leyenda del envase va en su spec.
- Mis pedidos sigue mostrando el total del pedido, que ya trae el descuento; mostrar los envases a recibir ahí queda para después.

## Pruebas

- `src/test/container-returns.test.ts`: lectura de partidas y descuento, checkout viejo, lo que se manda (solo partidas a cambio, enteros acotados), descuento con IVA (2 tambos y 1 cubeta: $1,000 y $1,160) y nombres de envase.
- Contra `valmarti-test` con `next start`: cotización con 2 tambos, 1 cubeta y 1 olla del N70; al recoger aparece el contador solo en tambo y cubeta. Guardar 2 tambos por la API pública dio descuento $900 + $144 y la página mostró $59,635.60 a transferir.
