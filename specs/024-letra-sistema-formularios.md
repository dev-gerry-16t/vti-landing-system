# Spec 024 — Letra del sistema en formularios, checkout y panel

Estado: implementado en TEST
Depende de: ninguno

En Windows, Montserrat y Open Sans como fuente web se ven pixeleadas en la letra chica de los formularios. El backoffice lo resolvió con Segoe UI (su spec 001); antes probó sin `antialiased` y con pesos fijos, y no bastó. La landing ya tenía esas dos cosas y seguía pixeleada.

## Qué cambia

- Clase `system-type` en `globals.css`: dentro de ella el texto y los títulos usan Segoe UI (en Mac y otros, la letra del sistema).
- Se aplica en:
  - el checkout (`/checkout/{código}`);
  - el panel del cliente (`/cliente/...`);
  - la entrada a la cuenta (`/cliente/entrar`);
  - el diálogo de solicitar cotización del carrito;
  - el formulario de contacto (solo el formulario, no su sección).
- El resto de la tienda (inicio, catálogo, fichas, títulos de sección) conserva Montserrat y Open Sans del manual. Decisión del usuario, 29 dic 2026.

## Qué no entra

- Cambiar la tipografía del resto del sitio.

## Cómo se comprueba

1. En Windows, las etiquetas y campos del checkout y del panel se ven nítidos.
2. El inicio y el catálogo siguen con Montserrat y Open Sans.
