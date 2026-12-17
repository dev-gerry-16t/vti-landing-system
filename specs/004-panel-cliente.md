# Spec 004 — Panel del cliente

Estado: implementado (probado en el navegador el 15 dic 2026 con cotizaciones reales)
Depende de: spec 003 (acceso), spec 005 (página pública de la cotización) y `vti-database-system` specs 034, 035 y 037.

El cliente ve sus cotizaciones y sus datos en `/cliente`, con el diseño de `vti-disenobase-design/src/components/client/ClientPanel.tsx` adaptado a la landing (encabezado y pie del sitio, sin el `ClientHeader` de demostración ni datos de ejemplo).

## Alcance

- **Rutas** (grupo `src/app/cliente/(panel)/`, para que `/cliente/entrar` quede fuera del panel):
  `/cliente` (Resumen), `/cliente/cotizaciones`, `/cliente/cuenta`, y `/cliente/pedidos`, `/cliente/pagos`, `/cliente/facturas` con «Próximamente».
- **Barra lateral:** inicial, nombre y correo de la cuenta; Resumen, Mis cotizaciones, Mis pedidos, Pagos, Facturas y Mi cuenta; el enlace Mi carrito; «Cerrar sesión» debajo de Mi carrito (16 dic 2026); la tarjeta «¿Seguimos con tu fórmula?» al catálogo. En móvil, el menú se desliza en horizontal y «Cerrar sesión» queda al final.
- **Ligar por correo** (base, spec 037): antes de leer `my_customer` se llama `claim_my_customer`, para que lo que el chat o un vendedor guardaron con el correo de la cuenta aparezca en el panel. Se llama en el servidor al cargar el panel (`loadAccount`), en el modal de cotizar del carrito y una vez por cuenta al entrar (`session-store`). Es idempotente; si falla, el panel sigue con lo ya ligado.
- **Resumen:**
  - saludo con el nombre;
  - tarjetas: cotizaciones vigentes (con el total de cotizaciones) y Pedidos, Pagos y Facturas como «Próximamente»;
  - la última cotización, con «Ver cotización» y «Volver a cotizar»;
  - el carrito: productos e importe de referencia, con «Revisar carrito» (o «Ir al catálogo» si está vacío).
- **Mis cotizaciones** (`my_quotes`):
  - folio, fecha, número de productos, total con IVA y estado: Vigente, Vencida o Cancelada;
  - «Ver cotización», hacia `/cotizaciones/{código}` (spec 005);
  - «Volver a cotizar»: lee los renglones con `my_quote_items`, pide a `POST /api/carrito` el nombre, la foto y el **precio vigente** de cada SKU, los suma al carrito y lleva a `/carrito`. Avisa qué SKU ya no se publican y no los agrega. Sirve también para cotizaciones vencidas;
  - «Nueva cotización», hacia el carrito;
  - sin cotizaciones: un aviso con «Ir al catálogo».
- **Mi cuenta:**
  - nombre, WhatsApp, empresa y ciudad, con `update_my_customer` (crea el cliente si la cuenta no tiene uno). El WhatsApp se edita sin código, como dato de contacto;
  - el correo se ve, pero no se cambia;
  - al guardar, los mismos datos se copian a la cuenta (`user_metadata`), como al cotizar, para que el encabezado y el modal de cotizar los usen;
  - si el teléfono es de una persona sin cuenta con el mismo correo, la base la liga y guarda lo escrito (spec 037); si es de otra persona, se muestra el aviso de la base («Escríbenos por WhatsApp para ligarlo a tu cuenta»);
  - Cerrar sesión.
- **Pedidos, Pagos y Facturas:** «Próximamente», con el enlace a WhatsApp para pedir hoy.
- Sin sesión, cualquier `/cliente/*` lleva a `/cliente/entrar` (proxy del spec 003). Nada se indexa.

## Decisiones

1. Los datos se leen en el servidor, con la sesión de las cookies y las funciones `my_*` (seguridad en la base: solo `customer_user_id` de la cuenta). La página no recibe datos de otras cuentas aunque se cambie el código.
2. «Volver a cotizar» usa el precio vigente, no el de la cotización vieja: la cotización nueva sale con los precios de hoy, y el carrito ya avisa si cambió.
3. Pedidos, Pagos y Facturas aparecen en el menú desde ahora, para que el cliente sepa que vienen; no muestran datos de ejemplo.

## Fuera de alcance

- Direcciones (el diseño las tiene; no se agregan hasta que existan en la base), pedidos, pagos y facturas.
- Ligar por teléfono las cotizaciones que hizo Vale por WhatsApp. Las que llevan el correo de la cuenta ya aparecen (spec 037 de la base); las demás esperan el código por WhatsApp, que prueba que el número es de esa persona.

## Cómo se comprueba

1. El cliente A no ve las cotizaciones del cliente B (lo garantiza `my_quotes`; se revisa con dos cuentas).
2. «Volver a cotizar» llena el carrito con los mismos SKU y cantidades, al precio vigente.
3. Mi cuenta guarda los cambios; el Resumen, la barra lateral, el encabezado y el modal de cotizar los muestran.
4. Sin sesión, `/cliente/cotizaciones` lleva a `/cliente/entrar?next=/cliente/cotizaciones`.
5. `npx tsc --noEmit`, `npx eslint` y `npx vitest run` pasan.
6. Quien cotizó por el chat con su correo y después entra con ese correo ve esa cotización, y su nombre si es la única persona sin cuenta con ese correo (probado en prod el 16 dic 2026).
7. «Cerrar sesión» se ve en todas las secciones del panel y lleva al inicio sin sesión.
