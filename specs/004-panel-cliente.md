# Spec 004 — Panel del cliente

Estado: borrador
Depende de: spec 003, y de `vti-database-system` spec 034.

El cliente ve sus cotizaciones y sus datos en `/cliente`, con el diseño de `vti-disenobase-design/src/components/client/ClientPanel.tsx`.

## Alcance

- Barra lateral con Resumen, Mis cotizaciones, Pedidos, Pagos, Facturas y Mi cuenta, y el enlace Mi carrito.
- **Resumen:** saludo, la última cotización y acceso al catálogo.
- **Mis cotizaciones** (`my_quotes`):
  - folio, fecha, total y estado: Vigente, Vencida o Cancelada;
  - «Ver PDF», hacia `/c/{código}`;
  - «Volver a cotizar», que carga sus renglones al carrito.
- **Mi cuenta:** nombre, empresa y ciudad (`update_my_customer`). El correo se ve, pero no se cambia aquí. El WhatsApp se edita sin código, como dato de contacto. Cerrar sesión.
- **Pedidos, Pagos y Facturas:** «Próximamente».
- Sin sesión, cualquier `/cliente/*` lleva a `/cliente/entrar`. No se indexa.

## Fuera de alcance

- Direcciones, pedidos, pagos y facturas.
- Cotizaciones que hizo Vale por WhatsApp. Aparecerán cuando exista el código por WhatsApp, que prueba que el número es de esa persona.

## Cómo se comprueba

1. El cliente A no ve las cotizaciones del cliente B.
2. «Volver a cotizar» llena el carrito con los mismos SKU y cantidades.
3. Mi cuenta guarda los cambios y el resumen los muestra.
