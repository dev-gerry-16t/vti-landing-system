# Spec 002 — Cotizar desde el carrito

Estado: borrador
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
  - SKU sin precio: se marca el renglón;
  - si falla la red, el carrito no se toca.
- **Google desde el modal:** al volver a `/carrito?cotizar=1`, el modal se abre con nombre y correo llenos. El carrito sigue, porque vive en el navegador.
- **Aviso de privacidad:** se agregan la cuenta del cliente, Google, el carrito en el navegador y Turnstile, y cambia la fecha.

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
