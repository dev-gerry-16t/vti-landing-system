# Spec 001 — Carrito

Estado: implementado
Depende de: ninguno. No usa la base, aparte de la lectura pública del catálogo que ya existe.

El cliente arma su carrito con las presentaciones del catálogo. El carrito vive en su navegador y desde ahí pide la cotización.

## Objetivo

Hoy elegir una presentación abre WhatsApp con un solo producto. Con el carrito, el cliente junta varios SKU y cantidades, revisa el resumen y pide una sola cotización.

## Alcance

- **Carrito en el navegador.**
  - `localStorage`, llave `valmarti.carrito.v1`.
  - Cada renglón guarda el SKU, la cantidad y una foto para mostrar: nombre, presentación, precio, imagen y dirección de la ficha.
  - Un SKU aparece una sola vez: agregarlo otra vez suma la cantidad.
  - La cantidad es un entero de 1 a 999 piezas, igual que en la base (spec 032).
  - Varias pestañas ven el mismo carrito.
- **Ficha del SKU** (`ProductDetail`).
  - El botón principal es «Agregar al carrito», con la cantidad que ya existe.
  - «Cotizar por WhatsApp» queda como enlace secundario.
  - Al agregar aparece un aviso con «Ver carrito».
- **Encabezado.** Carrito lleva a `/carrito` y muestra cuántos SKU hay. Entrar todavía no hace nada (spec 003).
- **Página `/carrito`**, adaptada de `vti-disenobase-design/src/components/client/CartPage.tsx`, debajo del encabezado del sitio:
  - migas, los tres pasos y la lista con la cantidad y el botón para quitar;
  - resumen lateral con productos, «IVA por confirmar», «Envío por cotizar» e importe de referencia;
  - «Solicitar cotización»;
  - carrito vacío con «Ir al catálogo».
  - No se indexa.
- **Precios al día.** `POST /api/carrito` recibe los SKU y responde, con el catálogo publicado, el nombre, la presentación, el precio, la imagen y la dirección vigentes de cada uno, o que ya no se publica. La página actualiza la foto guardada y avisa:
  - «El precio de {producto} cambió», si cambió;
  - «{producto} ya no está disponible», si ya no se publica. Ese renglón no entra en la cotización.
- **Mientras no exista el spec 002**, «Solicitar cotización» abre WhatsApp con la lista del carrito: producto, presentación, SKU y cantidad. El mensaje se arma con `buildWhatsAppUrl`.

## Fuera de alcance

- Guardar el carrito en la base o entre dispositivos.
- «Continuar a compra», pago y pedido (spec 005 de la base, sin redactar).
- «Completa tu fórmula». Puede volver con los complementos (spec 026 de la base, en borrador).
- IVA, envío y existencia. Se confirman en la cotización.

## Decisiones

1. El carrito guarda una foto de precio solo para mostrarlo. La cotización usa el precio vigente de la base.
2. El contador del encabezado cuenta SKU distintos, no piezas.
3. Si el `localStorage` no está disponible, el carrito vive mientras dure la página.

## Cómo se comprueba

1. Pruebas de `src/lib/cart.ts`: sumar el mismo SKU, tope de 999, cantidad no entera y subtotal en centavos.
2. Agregar desde la ficha: el contador cambia; al recargar o en otra pestaña, el carrito sigue.
3. En `/carrito`: cambiar cantidad, quitar y vaciar actualizan el resumen.
4. Un SKU que ya no se publica se marca y no entra en el mensaje.
5. «Solicitar cotización» abre WhatsApp con todos los renglones.
