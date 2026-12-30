# Spec 021 — Filtros en Mis cotizaciones

Estado: implementado en TEST
Depende de: el spec 045 de `vti-database-system` (`my_quotes` con PAGADA, `order_folio` y `pago`), el 019 (checkout) y el 020 (Mis pedidos).

Mis cotizaciones abre con las vigentes, y con botones se pasa a las pagadas y a las vencidas. Una cotización pagada ya no aparece como vencida.

## Qué cambia

- **Filtros** arriba de la lista: Vigentes (al abrir), Pagadas y Vencidas, cada uno con su número. Canceladas aparece solo si hay alguna. Cada filtro tiene su texto cuando está vacío; en Vigentes ofrece «Nueva cotización».
- **Estado «Pagada»**, con el folio del pedido debajo de la fecha.
- **Acciones según el estado:**
  - Vigente: «Pagar», que abre el checkout. Si ya subió comprobante dice «Ver pago»; si se rechazó, «Revisar pago».
  - Pagada: solo «Ver» y «Volver a cotizar»; «Ver» muestra el pedido (spec 022).
  - Todas: «Ver» (la cotización) y «Volver a cotizar».
- Marca «Pago en revisión» o «Pago rechazado» junto al estado.
- El Resumen del panel suma «Pagar» en la última cotización si está vigente.

## Qué no entra

- Guardar el filtro en la URL.
- Cotizaciones hechas por WhatsApp sin cuenta: siguen viéndose solo como pedidos (spec 020).

## Cómo se comprueba

1. Al abrir Mis cotizaciones se ven solo las vigentes.
2. «Pagadas» muestra COT-2026-0021 y COT-2026-0024 con «Ver» y «Volver a cotizar»; ya no salen en Vencidas.
3. «Vencidas» muestra las vencidas sin pedido.
4. Una vigente con comprobante enviado dice «Pago en revisión» y «Ver pago».
