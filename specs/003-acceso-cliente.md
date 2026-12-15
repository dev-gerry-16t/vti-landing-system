# Spec 003 — Acceso del cliente

Estado: implementado
Depende de: `vti-database-system` specs 034 y 035.

El cliente entra a su cuenta sin contraseña: con su correo y un código o un enlace mágico, o con Google.

## Alcance

- `@supabase/ssr`, con el mismo patrón de `vti-backoffice-system`: cliente de navegador, cliente de servidor y `proxy.ts`, que solo cubre `/cliente`, `/auth/callback` y `/auth/confirm`.
- `/cliente/entrar`:
  - **Correo:** se escribe el correo y la página llama a la Edge Function `access-code` (spec 035 de la base) con el token de Turnstile. Esa función pide el código a Auth sin que Auth mande correo y lo envía por Microservicios con la plantilla `vti-acceso-v1` (`Valmarti/Correos/acceso.html`). El cliente escribe el código y la página lo valida con `verifyOtp({ email, token, type: "email" })`. El mismo correo trae el enlace mágico a `/auth/confirm`. La landing no llama a `signInWithOtp`.
  - «Continuar con Google»: botón oficial de Google Identity Services (`GoogleButton.tsx`, ventana emergente). Google entrega el token a la página y `signInWithIdToken` (con nonce) abre la sesión en Supabase. No hay redirección, así que no depende de las Redirect URLs ni puede caer en la Site URL del backoffice, y Google muestra el dominio de la landing. Si el script de Google no carga, queda el botón de redirección de Supabase (`signInWithOAuth` y `/auth/callback`).
  - Configuración: `NEXT_PUBLIC_GOOGLE_CLIENT_ID`; en Google Cloud, los orígenes de la landing en «Authorized JavaScript origins»; en Supabase, el mismo Client ID en el proveedor Google.
  - Turnstile protege el envío de códigos; lo valida `access-code`. El captcha de Supabase Auth no se activa, para no romper el login del backoffice.
  - `?correo=` en `/cliente/entrar` llena el correo (lo usa el botón «Entrar a mi cuenta» del correo de la cotización).
- La primera vez que alguien entra, se le crea la cuenta: no hay registro aparte.
- `/auth/callback`: termina el acceso de Google (`exchangeCodeForSession`).
- `/auth/confirm`: recibe `token_hash`, `type` y `next` del enlace del correo y llama a `verifyOtp({ token_hash, type })`.
- Las dos regresan a `next` (`/cliente` o `/carrito?cotizar=1`), y solo aceptan rutas internas.
- Encabezado: Entrar lleva a `/cliente`. Con sesión muestra el primer nombre.
- Cerrar sesión, en Mi cuenta. Mientras llega el spec 004, `/cliente` es una bienvenida provisional con el nombre, el correo, «Ir al catálogo» y «Cerrar sesión».
- Aviso de privacidad: la cuenta, Google, la cookie de sesión y Turnstile.

## Fuera de alcance

- Contraseñas. La landing nunca las ofrece.
- Passkey. Se revisa cuando Supabase la soporte de forma estable.
- Código por WhatsApp. Queda pendiente hasta tener una cuenta de WhatsApp Business API; Microservicios ya tiene el envío de plantillas.
- SMS.

## Cómo se comprueba

1. Entrar con código por correo y con el enlace mágico: el panel abre. Un código equivocado o vencido avisa sin dejar entrar.
2. Entrar con Google: regresa a la página de origen con sesión.
3. Un usuario del personal que entra aquí no obtiene permisos del backoffice.
4. Pedir muchos códigos seguidos responde que se espere (429 de `access-code`).
5. Los correos de invitación y recuperación del backoffice no cambian.

## Implementación

- `src/lib/supabase/{env,client,server}.ts`, `src/proxy.ts` (solo `/cliente`), `src/lib/account.ts` (`safeNext`, correo, código y primer nombre, con pruebas) y `src/lib/session-store.ts` (sesión del encabezado).
- `src/app/cliente/entrar/page.tsx` con `src/components/account/SignIn.tsx` y `Turnstile.tsx` (`appearance: interaction-only`).
- `src/app/auth/confirm/route.ts` y `src/app/auth/callback/route.ts`.
- El código de Auth puede tener de 6 a 8 dígitos («Email OTP Length»); la pantalla acepta ambos.

## Comprobado

- Sin sesión, `/cliente/*` manda a `/cliente/entrar?next=…`; con sesión, `/cliente/entrar` manda a `next`.
- Enlace de `/auth/confirm` con un `token_hash` real de `valmarti-test`: abre la sesión, `/cliente` saluda con el nombre y el correo, y el mismo enlace otra vez avisa «enlace no válido».
- `next` hacia otro sitio se cambia por `/cliente`.
- Pendiente en el navegador: pedir el código (Turnstile real) y entrar con Google desde `localhost:3001` (URL de regreso registrada en Supabase).
