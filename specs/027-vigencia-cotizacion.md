# Spec 027 — La landing dice la vigencia que fija el dueño

Estado: implementado en TEST
Depende de: spec 050 de la base (`quote_validity_days`) y spec 028 del backoffice

## Objetivo

La cotización ya no vale 10 días fijos: empieza en 5 y el dueño la cambia en Tu cuenta. La landing deja de decir «10 días».

## Alcance

- `useQuoteValidityDays()` (`src/lib/quote-validity.ts`) lee `quote_validity_days()` con la llave pública, una vez por visita.
- Carrito: «Precios antes de IVA. La cotización vive N días.»
- Solicitar cotización: «…con precios vigentes por N días.»
- Cotización lista: «Es válida hasta el 3 de enero.», con la fecha real de la cotización (`valid_until`).
- Si la lectura falla, el texto no dice el número en lugar de mostrar uno equivocado.

## Criterios de aceptación

1. Con 5 días en el backoffice, el carrito y el diálogo dicen «5 días».
2. Al crear una cotización, el aviso da su fecha de vencimiento.
3. Pruebas en `src/test/quote-validity.test.ts`.
