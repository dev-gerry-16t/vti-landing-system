# Spec 025 — Checkout: «Recoge en sucursal» o «Envío», con dirección de Google Maps

Estado: implementado en TEST
Depende de: el spec 048 de `vti-database-system` (zonas, fleteras y guía del cliente) y el 019 (checkout).

El cliente ya no elige entre reparto y fletera: elige recoger o envío, escribe su dirección con ayuda de Google y la página le dice cómo le llega.

## Qué cambia

- **Paso 1 · ¿Cómo lo recibes?:** dos tarjetas, «Recoge en sucursal» y «Envío».
- **Dirección (Envío):**
  - Un campo con el autocompletado de Google (Places API New, solo México). Al elegir una sugerencia se llenan calle y número, colonia, CP, municipio y estado.
  - Un mapa (Maps JavaScript API) con el pin en la dirección. Si el pin quedó mal, el cliente lo arrastra y la página guarda ese punto.
  - Quién recibe, teléfono y referencias, como hoy.
  - Si Google no carga (sin llave o sin conexión), queda el formulario de hoy y la base mide con el CP.
- **Opciones según la zona** (`checkout_shipping_options`, spec 048), en cuanto la dirección tiene coordenadas:
  - LOCAL: «Te lo llevamos · envío gratis».
  - METRO: «Te lo llevamos · {costo} con IVA · sale en al menos {días} días» y «Yo mando mi guía».
  - NATIONAL: Tres Guerras (ocurre o a domicilio, «el flete lo pagas al recibir») y «Yo mando mi guía». El precio del flete se sigue pidiendo como hoy.
  - «Yo mando mi guía» muestra los bultos y el peso estimados, y avisa: «Después de pagar subes tu guía en Mis pedidos. Revisa que tu paquetería acepte estos productos».
- **Mis pedidos:** en un pedido «Yo mando mi guía» pagado, «Subir mi guía» (foto o PDF, paquetería y número de guía) con la Edge Function `my-customer-label`.
- **Llave de Google en el navegador:** `NEXT_PUBLIC_GOOGLE_MAPS_KEY`, restringida en Google Cloud a valmarti.com.mx, el dominio de test de Vercel y localhost:3001, con solo Places API (New) y Maps JavaScript API.
- Se quita el aviso «Solo para direcciones a no más de 10 km»: ya no hace falta.

## Qué no entra

- Guardar direcciones del cliente para reusarlas.
- Cotizar el flete al momento.

## Cómo se comprueba

1. Una dirección cercana elegida en el autocompletado ofrece solo «envío gratis».
2. Una de Tlalnepantla ofrece el reparto con costo y días, y «Yo mando mi guía», sin Tres Guerras.
3. Una de Monterrey ofrece Tres Guerras y «Yo mando mi guía».
4. Mover el pin cambia la zona cuando cruza el radio.
5. Sin la llave de Google, el formulario funciona y se mide con el CP.
6. Un pedido «Yo mando mi guía» pagado deja subir la guía en Mis pedidos, y el personal la ve en el backoffice.

## Notas de implementación

- `src/lib/google-maps.ts` carga Maps JavaScript con `loading=async`, idioma español y región MX. El autocompletado usa `AutocompleteSuggestion` de Places (New) con sesión, solo México; al elegir, `fetchFields` trae componentes y ubicación. Si Google rechaza la llave (`gm_authFailure`) o el script no carga, se ocultan buscador y mapa y queda el formulario.
- El pin usa `google.maps.Marker` arrastrable: el marcador avanzado pide un Map ID. Si se crea uno en Google Cloud, se puede cambiar.
- Municipio: `administrative_area_level_2` y, si no viene, la localidad. Los campos quedan editables después de elegir.
- Las opciones se piden con CP, estado y municipio completos (450 ms después del último cambio). Si la base responde `needs_geocode`, se llama a `geocode-postal-code` y se pregunta otra vez.
- Una dirección guardada que se vuelve a editar conserva su punto como `PIN`.
- El aviso de privacidad suma Google Maps en el paso de envío y los datos de la guía del cliente.
- Pruebas: `src/test/shipping-zone.test.ts`.
- Marcar en el mapa (pedido del usuario, 29 dic 2026): el mapa se ve desde el inicio, sobre la zona metropolitana. Tocarlo pone el pin y la función `geocode-postal-code` (con `lat` y `lng`, llave del servidor) devuelve calle, colonia, CP, municipio y estado de ese punto. Mover el pin menos de 50 m de una dirección buscada conserva la dirección elegida. En la CDMX la alcaldía viene como `administrative_area_level_3`.
