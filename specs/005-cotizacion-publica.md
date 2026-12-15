# Spec 005 — Cotización pública en la landing

Estado: implementado (faltan los enlaces de correo, n8n y la redirección del backoffice)
Depende de: `vti-backoffice-system` spec 011 (lo reemplaza) y `vti-database-system` specs 027 y 035.

El cliente abre su cotización en la página principal, `/cotizaciones/{código}`, y ya no en el backoffice.

## Alcance

- **Página `/cotizaciones/[codigo]`** (`src/app/cotizaciones/[codigo]/page.tsx`), con el encabezado y el pie de la landing y `noindex`. El código es el `public_code` de la cotización (UUID). Nunca el id ni el folio, que se adivinan.
  - Vigente con PDF: folio, vigencia, el PDF incrustado (en celular, «Ver PDF») y «Descargar PDF».
  - PDF preparándose: se recarga sola cada 3 segundos, hasta 20 veces.
  - PDF pendiente o fallido: «Su cotización está guardada, en un momento se la enviamos».
  - Vencida o cancelada: aviso y WhatsApp. No entrega el PDF.
  - Código inválido o inexistente: «No encontramos esta cotización».
  - Recuadro «Sus cotizaciones, en su cuenta» con «Entrar a mi cuenta» (sustituye al recuadro de la plantilla v2 cuando el correo llega con v1) y botón de WhatsApp con el folio.
- **Ruta `/cotizaciones/[codigo]/pdf`**: vuelve a revisar código y vigencia y entrega el PDF con el título corregido (`withQuoteTitle`). `?descargar=1` lo descarga. Responde 404, 409 (preparándose), 410 (vencida o cancelada) y 502.
- **Lectura:** `public_quote_pdf` con la llave pública; el estado del trabajo y el archivo, de Microservicios (`src/lib/sws.ts`, solo lectura y solo en el servidor).

## Configuración

- `SWS_API_URL`, `SWS_API_KEY` y `SWS_TENANT_ID` en el servidor de la landing (`.env.local` y Vercel), sin `NEXT_PUBLIC_`. Es la primera llave secreta de la landing: solo la usan esta página y su ruta del PDF.

## Activación (después de publicar esta landing)

Todo queda listo y se enciende con una sola dirección, `PUBLIC_QUOTE_URL=https://www.valmarti.com.mx/cotizaciones`:
- Secreto de la Edge Function `web-quote`: «Ver cotización» del correo y del modal va a la landing (spec 035 de la base). Sin él, va a `/c/` del backoffice.
- Variable del backoffice en Vercel: `/c/{código}` y `/c/{código}/pdf` redirigen con 308 (spec 014 del backoffice).
- n8n: el nodo «Datos de la cotizacion» del subflujo «VALMARTI | Crear cotización» arma `{PUBLIC_QUOTE_URL}/{código}`. Mientras no cambie, el enlace viejo sigue funcionando por la redirección.

## Comprobado

- Cotización guardada con el PDF fallido: muestra «está guardada»; su `/pdf` responde 409.
- Código inexistente o el folio en lugar del código: «No encontramos esta cotización»; su `/pdf` responde 404.
- Falta en el navegador: una cotización con PDF listo (requiere las variables `SWS_*` en la landing).
