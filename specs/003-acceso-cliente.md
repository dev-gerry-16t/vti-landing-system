# Spec 003 — Acceso del cliente

Estado: borrador
Depende de: `vti-database-system` spec 034.

El cliente entra a su cuenta sin contraseña: con Google, o con un código de 6 dígitos o un enlace que llegan a su correo.

## Alcance

- `@supabase/ssr`, con el mismo patrón de `vti-backoffice-system`: cliente de navegador, cliente de servidor y `proxy.ts`, que solo cubre `/cliente` y `/auth/callback`.
- `/cliente/entrar`:
  - «Continuar con Google»;
  - correo → código de 6 dígitos (`signInWithOtp`, `verifyOtp`); el mismo correo trae el enlace mágico.
- `/auth/callback`: termina el acceso de Google y del enlace, y regresa a donde estaba el cliente (`/cliente` o `/carrito?cotizar=1`).
- Encabezado: Entrar lleva a `/cliente`. Con sesión muestra el primer nombre.
- Cerrar sesión, en Mi cuenta.

## Fuera de alcance

- Contraseñas. La landing nunca las ofrece.
- Passkey. Se revisa cuando Supabase la soporte de forma estable.
- Código por WhatsApp. Pide una plantilla de autenticación de Meta en Microservicios.

## Cómo se comprueba

1. Entrar con código: el panel abre. Un código equivocado o vencido avisa sin dejar entrar.
2. Entrar con Google: regresa a la página de origen con sesión.
3. Un usuario del personal que entra aquí no obtiene permisos del backoffice.
