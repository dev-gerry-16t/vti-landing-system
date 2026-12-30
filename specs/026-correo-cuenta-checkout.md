# Spec 026 — Checkout: correo solo para quien no tiene cuenta

Estado: implementado en TEST
Depende de: el spec 049 de `vti-database-system` y el 019 (checkout).

El campo «Correo para ver tu pedido en tu cuenta» sirve para que un cliente sin cuenta (por ejemplo, de WhatsApp) vea su pedido en Mi VALMARTI. Si la cotización ya es de una cuenta, no se pide.

## Qué cambia

- `checkout_view` trae `quote.account_email`: el correo de la cuenta de la cotización (o de la persona ligada), enmascarado («ge•••@gmail.com»), porque el link se comparte sin sesión.
- Con cuenta, en lugar del campo se muestra «Tu cuenta» con el correo, sin editar, y «Sigue tu pedido y su envío en Mi VALMARTI con esta cuenta». Si quien abre el checkout tiene sesión con esa cuenta, se ve el correo completo.
- Sin cuenta, el campo queda igual (opcional).

## Cómo se comprueba

1. COT-2026-0025 (de una cuenta) muestra el correo y no el campo.
2. Una cotización sin cuenta muestra el campo.
3. Con sesión de la cuenta dueña se ve el correo completo; sin sesión, enmascarado.
