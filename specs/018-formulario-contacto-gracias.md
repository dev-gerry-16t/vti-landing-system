# Spec 018 — El formulario de contacto se guarda y lleva a «Gracias»

Estado: implementado
Depende de: el spec 042 de `vti-database-system` (Edge Function `web-contact`), el spec 023 del backoffice, el spec 016 (`heroPicks`) y el spec 017 (listas de GA4).

El formulario «Cuéntanos qué necesitas» guarda la solicitud en la base y lleva a una página de gracias con productos de su interés. Ya no abre WhatsApp por su cuenta.

## Qué cambia

- **Formulario** (`ContactForm`):
  - Al enviar, manda los datos a `web-contact` con el token de Turnstile (el mismo componente del carrito) y un campo trampa oculto `sitio_web`.
  - El texto de la sección pasa a «Llena el formulario y te escribiremos por WhatsApp.».
  - El botón dice «Enviando…» mientras espera y no se puede tocar dos veces.
  - Al guardarse, manda `generate_lead` con `lead_source: formulario_contacto` y abre `/gracias?intereses=<id>,<id>`, con los id de categoría que marcó. El evento sale del formulario, no de la página de gracias, para que recargarla no lo cuente dos veces.
  - Si falla (red, 403, 429 o 5xx), guarda en `sessionStorage` el mensaje de WhatsApp que se armaba antes y abre `/gracias?envio=whatsapp`. Los datos personales nunca van en la dirección.
  - Los productos de interés se guardan por id de categoría (`src/data/categories.ts`), no por nombre.
- **Página `/gracias`**:
  - `noindex`, fuera del sitemap.
  - Si se guardó:
    - «¡Gracias! Recibimos tu solicitud.» y «Te escribiremos por WhatsApp», con el horario de atención de la sucursal.
    - Botón secundario «¿Prefieres escribirnos ahora? Abrir WhatsApp», con un mensaje corto sin datos personales: «Hola VALMARTI, acabo de enviar una solicitud desde la página.».
  - Si falló (`envio=whatsapp`):
    - «No pudimos registrar tu solicitud. Envíanosla por WhatsApp y te atendemos.»
    - El botón principal abre WhatsApp con el mensaje guardado en `sessionStorage`. Si no está (otra pestaña o se borró), usa el mensaje genérico de cotizar. Al usarlo se borra.
  - Carrusel «Productos que te pueden interesar»:
    - Productos de las categorías de `intereses`, pasadas a `catalogSlug`, hasta 12, en el orden del catálogo.
    - Sin intereses válidos, los de `heroPicks`.
    - Usa `ProductCard`, con foto, precio y «Agregar al carrito».
    - Se mide como la lista `gracias` («Gracias (formulario)») del spec 017.
  - Debajo, «Ver catálogo completo» y «Volver al inicio».
- **Aviso de privacidad:** la línea del formulario dice que los datos se guardan para darte seguimiento, en lugar de «El formulario no guarda tus datos en el sitio». Cambia su fecha.

## Qué no entra

- Avisos al equipo de una solicitud nueva.
- Pedir el correo en el formulario.
- Abrir WhatsApp en automático: el dueño lo quita (27 dic 2026).

## Cómo se comprueba

En la landing de test, con el spec 042 desplegado en `valmarti-test`:

1. Enviar el formulario con un teléfono nuevo abre `/gracias?intereses=…` y no abre WhatsApp. La solicitud aparece en el backoffice y la persona es Lead.
2. El carrusel muestra productos de las categorías elegidas. Sin elegir ninguna, los de «Precios de hoy».
3. Recargar `/gracias` no vuelve a mandar `generate_lead`.
4. Con la función apagada o sin red, abre `/gracias?envio=whatsapp` y el botón abre WhatsApp con el mensaje completo.
5. Llenar a mano el campo trampa: la página responde como éxito y no se guarda nada.
6. `/gracias` lleva `noindex`.
7. `npm test`, `tsc` y `eslint` pasan, con casos para pasar intereses a categorías del catálogo y para el mensaje de respaldo.

## Decisiones

1. El dueño pide guardar el formulario como lead en el backoffice y llevar a una página de gracias con un carrusel de productos (27 dic 2026).
2. Ya no se abre WhatsApp en automático. Queda como botón opcional, y como principal solo si el guardado falló.

## Cómo quedó

- `src/lib/contact.ts`: los intereses viajan por id; `contactPayload` arma el cuerpo de `web-contact` (tipo en mayúsculas, solo id conocidos), `thanksHref` y `interestCatalogSlugs` pasan los id a la dirección y al catálogo, y el mensaje de respaldo traduce los id a nombres.
- `ContactForm`: Turnstile con la acción `contacto`, campo trampa `sitio_web` fuera de la pantalla, «Enviando…» y botón «Enviar solicitud». Cualquier respuesta que no sea 2xx, o la falta de red o de captcha, lleva al respaldo por WhatsApp.
- `/gracias` (`src/app/gracias/page.tsx`): el carrusel sale de `src/lib/thanks.ts` y se pinta con `ThanksCarousel`. `ThanksWhatsApp` lee el mensaje guardado al hacer clic y lo borra; sin JavaScript el enlace usa el mensaje genérico.
- El sitio no tiene sitemap, así que `/gracias` no aparece en ninguno.
- Comprobado en local contra `valmarti-test`: las tres variantes de `/gracias` (con intereses, sin ellos y `envio=whatsapp`) llevan `noindex` y muestran el carrusel correcto. El envío real con Turnstile queda para la landing de test: en local la función solo acepta el origen `http://localhost:3001`.
