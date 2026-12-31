# Specs de la landing

Cada cambio que agrega una operación nueva al sitio se documenta aquí, en el mismo trabajo que el código. Al cerrarlo se crea su commit. No se hace push.

1. Se redacta el spec en `borrador` mientras falte una decisión.
2. Pasa a `listo para implementar` cuando ya se puede escribir código sin inventar reglas.
3. Se implementa, se comprueba y pasa a `implementado`, en este índice y en el archivo.

Los cambios de base de datos viven en `vti-database-system/specs`. Aquí solo se cita el número.

| Spec | Qué cierra | Estado |
|---|---|---|
| [001-carrito.md](001-carrito.md) | Agregar al carrito desde la ficha, contador en el encabezado y página `/carrito`, guardado en el navegador | implementado |
| [002-cotizar-carrito.md](002-cotizar-carrito.md) | Modal de datos, cotización guardada en la base y PDF por correo. Depende de la base 034 y 035 | implementado |
| [003-acceso-cliente.md](003-acceso-cliente.md) | Entrar sin contraseña: Google, o código y enlace por correo. Depende de la base 034 | implementado |
| [004-panel-cliente.md](004-panel-cliente.md) | Panel `/cliente`: resumen, cotizaciones y cuenta. Depende del 003 | implementado |
| [005-cotizacion-publica.md](005-cotizacion-publica.md) | La cotización pública pasa del backoffice (`/c/`) a la landing (`/cotizaciones/{código}`) | implementado |
| [006-cache-catalogo.md](006-cache-catalogo.md) | El catálogo se guarda 5 minutos en el servidor; el carrito sigue leyendo el precio al momento | implementado |
| [007-agregar-desde-catalogo.md](007-agregar-desde-catalogo.md) | La tarjeta y el renglón de la lista agregan al carrito en lugar de «Cotizar» | implementado |
| [008-aviso-cambio-catalogo.md](008-aviso-cambio-catalogo.md) | Borrar la caché del catálogo cuando cambia algo en la base (ruta `/api/revalidar`, caché de 1 hora). Depende del spec 052 de la base | implementado |
| [009-boton-mayoreo.md](009-boton-mayoreo.md) | Tarjeta «Mayoreo» junto a las líneas, que borra los filtros y muestra todo el mayoreo; se quita «Tipo de venta» | implementado |
| [010-carrusel-mayoreo.md](010-carrusel-mayoreo.md) | Carrusel de SKU de mayoreo en la sección «Mayoreo» de la portada | implementado |
| [011-busqueda-fuera-del-filtro.md](011-busqueda-fuera-del-filtro.md) | Con 0 resultados por un filtro, dice en qué categorías sí está lo que se busca; el contador dice dónde se busca | implementado |
| [012-analitica-ga4.md](012-analitica-ga4.md) | Google Analytics 4: vistas de página y eventos de ficha, carrito, cotización, chat y WhatsApp; aviso de privacidad actualizado | implementado |
| [013-iconos-nitidos.md](013-iconos-nitidos.md) | Manifest con íconos de 192 y 512 px e ícono de iPhone para que el isotipo no se vea pixelado en Android y Chrome | implementado |
| [014-fotos-por-tamano.md](014-fotos-por-tamano.md) | La ficha usa la foto WebP de 1200 px y las miniaturas la de 200 px; JPEG de respaldo. Depende del spec 018 del backoffice | implementado en TEST |
| [015-buscador-catalogo-general.md](015-buscador-catalogo-general.md) | El buscador de la página del catálogo hace lo mismo que el del encabezado: sugiere de todo el catálogo y abre los resultados sin categoría ni filtros | implementado en TEST |
| [016-hero-lista-precios.md](016-hero-lista-precios.md) | La esfera del hero se convierte cada ciclo en una tarjeta «Precios de hoy» con 3 productos de menudeo y 2 de mayoreo | implementado en TEST |
| [017-analitica-listas.md](017-analitica-listas.md) | GA4: `view_item_list` y `select_item` para catálogo, buscadores, «Precios de hoy» del hero y carrusel de mayoreo | implementado en TEST |
| [018-formulario-contacto-gracias.md](018-formulario-contacto-gracias.md) | El formulario de contacto guarda la solicitud y lleva a `/gracias` con productos de su interés; ya no abre WhatsApp solo | implementado |
| [019-checkout.md](019-checkout.md) | `/checkout/{código}`: entrega, datos para transferir y comprobante; cambia según el estado (en revisión, rechazado, vencido, pagado). Depende de la base 004, 043 y 044 | implementado en TEST |
| [020-mis-pedidos.md](020-mis-pedidos.md) | Mis pedidos del panel: lista, detalle con envío y guía, y «Ya lo recibí». Depende de la base 044 | implementado en TEST |
| [021-filtros-cotizaciones.md](021-filtros-cotizaciones.md) | Mis cotizaciones abre con las vigentes y filtra pagadas y vencidas; «Pagar» y «Ver pedido» según el estado. Depende de la base 045 | implementado en TEST |
| [022-cotizacion-pagada.md](022-cotizacion-pagada.md) | La cotización pagada muestra su pedido en lugar del PDF y «Volver a cotizar» en lugar de pagar; el pedido solo con sesión | implementado en TEST |
| [023-miniaturas-checkout-pedido.md](023-miniaturas-checkout-pedido.md) | Foto pequeña de cada producto en el checkout y en el detalle del pedido. Depende de la base 046 | implementado en TEST |
| [024-letra-sistema-formularios.md](024-letra-sistema-formularios.md) | Segoe UI (letra del sistema) en checkout, panel del cliente y formularios; el resto conserva las fuentes del manual | implementado en TEST |
| [025-checkout-envio-por-zona.md](025-checkout-envio-por-zona.md) | «Recoge en sucursal» o «Envío»: dirección con Google Maps, opciones por zona (reparto gratis, reparto metropolitano con costo, Tres Guerras, «Yo mando mi guía») y subir la guía en Mis pedidos. Depende de la base 048 | implementado en TEST |
| [026-correo-cuenta-checkout.md](026-correo-cuenta-checkout.md) | El checkout pide el correo de contacto solo si la cotización no es de una cuenta; si lo es, muestra el correo de la cuenta sin editar. Depende de la base 049 | implementado en TEST |
| [027-vigencia-cotizacion.md](027-vigencia-cotizacion.md) | La vigencia de la cotización sale de la base (5 días, configurable en el backoffice) en el carrito, el diálogo y el aviso de cotización lista. Depende del spec 050 de la base | implementado en TEST |
| [028-envase-a-cambio.md](028-envase-a-cambio.md) | «¿Traes tus envases a cambio?» en el checkout al recoger o con reparto propio: contador por partida, descuento antes de IVA en el monto y en «Tu pedido». Depende de la base 053 | implementado en TEST |
| [029-resenas-google.md](029-resenas-google.md) | «Lo que dicen nuestros clientes» muestra las reseñas reales de Google Maps (Places API desde el servidor, caché de 6 horas) en lugar de los textos de relleno | listo para implementar |
