# Spec 002 — Cotizar desde el carrito

Estado: implementado (probado de punta a punta el 15 dic 2026: cotización con sesión, PDF por correo)
Depende de: spec 001, y de `vti-database-system` specs 034 y 035.

«Solicitar cotización» guarda la cotización en la base y el cliente recibe el PDF en su correo, sin crear contraseña.

## Objetivo

Que pedir una cotización tome un solo paso. La persona deja nombre, WhatsApp y correo, y queda registrada. Su correo se comprueba después, con el enlace que llega junto con el PDF, o al entrar con Google.

## Alcance

- **Modal de solicitud** con el `Dialog` del sitio.
  - **Sin sesión:**
    - «Continuar con Google»;
    - formulario con nombre, WhatsApp (10 dígitos) y correo, obligatorios;
    - empresa, ciudad y notas, opcionales;
    - Turnstile invisible y enlace al aviso de privacidad.
  - **Con sesión:** los datos ya llenos y editables.
- **Envío** a la Edge Function `web-quote` (base 035), con los SKU y cantidades del carrito, sin precios.
- **Confirmación:**
  - folio, total y «Te enviamos el PDF a {correo}»;
  - «Ver cotización», que abre `/c/{código}` del backoffice;
  - «Ir a mi cuenta».
  - Después se vacía el carrito.
- **Errores:**
  - límite de envíos: «Ya recibimos varias solicitudes. Inténtalo en una hora o escríbenos por WhatsApp»;
  - SKU sin precio: la base no dice cuál, así que el modal pide revisar el carrito; la revisión de `/api/carrito` marca el renglón que ya no está a la venta;
  - si falla la red, el carrito no se toca.
- **Google desde el modal:** el botón directo de Google (spec 003) abre la sesión sin salir de la página; el modal se llena con nombre y correo y el carrito no se mueve. Ya no hace falta `/carrito?cotizar=1`. Si el script de Google no carga, el modal solo muestra el formulario.
- **Aviso de privacidad:** ya cubre la cuenta del cliente, Google, el carrito en el navegador y Turnstile (spec 003).

## Fuera de alcance

- Código de verificación antes de cotizar. El dueño decidió comprobar el correo después.
- Pago, pedido y dirección de envío.

## Pendiente para pasar a listo

- Base 034 y 035 implementadas en `valmarti-test`.
- Llave de Turnstile y credenciales de Google.
- La plantilla `vti-cotizaciones-v2` (`Valmarti/Correos/cotizacion-v2.html`) cargada en Resend.

## Cómo se comprueba

1. Sin sesión, cotizar con dos SKU: la cotización aparece en el backoffice con canal Web, llega el correo con el PDF y `/c/{código}` abre.
2. Con un SKU sin precio, no se guarda nada y se marca el renglón.
3. Al sexto intento en una hora desde la misma IP, aparece el aviso de límite.

## Implementación

- `src/lib/quote-request.ts`: validación con zod (WhatsApp a 10 dígitos, aceptando +52), cuerpo para `web-quote` (solo SKU y cantidades) y textos de error. Con pruebas.
- `src/components/cart/QuoteRequestDialog.tsx`: Google, formulario, Turnstile (`action: cotizar`), envío con el token de la sesión si la hay, confirmación y carrito vacío al terminar. Se limpia al cerrar.
- `CartPage.tsx`: «Solicitar cotización» abre el modal; «O cotiza por WhatsApp» queda como enlace.
