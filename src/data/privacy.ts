// Aviso de privacidad integral. Propuesta pendiente de revisión legal.
// El responsable, el correo y el domicilio salen de `site` para que cambien en un solo lugar.
import { site } from "@/config/site";

export const privacyUpdated = "29 de diciembre de 2026";

export type PrivacyBlock = { p: string } | { list: string[] };
export type PrivacySection = { id: string; title: string; blocks: PrivacyBlock[] };

const { owner, regime, privacyEmail } = site.legal;

export const privacySections: PrivacySection[] = [
  {
    id: "responsable",
    title: "1. Quién es responsable de tus datos",
    blocks: [
      {
        p: `${owner}, ${regime}, que opera con el nombre comercial ${site.name} ${site.tagline} (en adelante, "${site.name}"), con domicilio en ${site.address}, es responsable del uso y la protección de tus datos personales, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.`,
      },
      {
        p: `Para cualquier asunto relacionado con tus datos personales puedes escribirnos a ${privacyEmail} o llamarnos al ${site.phoneDisplay}.`,
      },
    ],
  },
  {
    id: "datos",
    title: "2. Qué datos personales recabamos",
    blocks: [
      { p: "Recabamos tus datos cuando nos los das directamente, por estos medios:" },
      {
        list: [
          "Formulario de contacto del sitio: nombre, empresa (opcional), ciudad y estado, número de WhatsApp, tipo de cliente, productos de interés y el mensaje que escribas. Guardamos tu solicitud, ligada a tu número de WhatsApp, para darte seguimiento por ese medio.",
          "Chat con Marti, nuestro asesor automatizado: los mensajes que escribas en la conversación.",
          "Tu cuenta de cliente en el sitio: correo electrónico y, si entras con Google, el nombre y la foto de perfil que Google comparte con nosotros. Cuando cotizas con tu cuenta, guardamos en ella tu nombre, WhatsApp, empresa y ciudad para no volver a pedírtelos. No usamos contraseñas: entras con Google o con un código que te enviamos por correo.",
          "WhatsApp, teléfono, correo electrónico, redes sociales o visita a sucursal: nombre, teléfono, correo electrónico y los datos de tu pedido.",
          "Cotizaciones, pedidos y envíos: nombre o razón social, teléfono, correo electrónico, domicilio de entrega y datos de la persona que recibe.",
          "Pago de tu pedido en el sitio: el comprobante de tu transferencia (foto o PDF), el monto y la fecha que nos indiques. El comprobante puede mostrar tu nombre, tu banco y parte de tu número de cuenta; solo lo usamos para confirmar tu pago.",
          "Envío de tu pedido: la dirección de entrega y el punto en el mapa que elegiste, para saber si te lo llevamos nosotros, con fletera o con tu propia guía. Si mandas tu guía, guardamos el archivo (foto o PDF), la paquetería y el número de guía.",
          "Facturación: nombre o razón social, RFC, régimen fiscal, código postal del domicilio fiscal, uso del CFDI y correo electrónico.",
        ],
      },
      {
        p: "No recabamos datos personales sensibles. Te pedimos no compartirlos en el formulario, el chat ni por WhatsApp. Tampoco recabamos datos de tarjetas bancarias en este sitio.",
      },
    ],
  },
  {
    id: "finalidades",
    title: "3. Para qué usamos tus datos",
    blocks: [
      { p: "Usamos tus datos para estas finalidades, que son necesarias para la relación que tienes con nosotros:" },
      {
        list: [
          "Atender tus preguntas y solicitudes de información.",
          "Elaborar y enviarte cotizaciones.",
          "Procesar, preparar y entregar tus pedidos, por paquetería o en sucursal.",
          "Confirmar tus pagos y mostrarte tus pedidos, su envío y su guía en tu cuenta.",
          "Darte seguimiento por WhatsApp, teléfono o correo electrónico sobre tu solicitud, cotización o pedido.",
          "Emitir tus facturas y cumplir nuestras obligaciones fiscales y legales.",
          "Atender aclaraciones, devoluciones y el programa de envase a cambio.",
        ],
      },
      { p: "De manera adicional, y solo si no te opones, usamos tus datos para:" },
      {
        list: [
          "Enviarte promociones, listas de precios, lanzamientos y novedades.",
          "Pedirte tu opinión sobre nuestros productos y servicio.",
        ],
      },
      {
        p: `Si no quieres que usemos tus datos para estas finalidades adicionales, escríbenos a ${privacyEmail} o dínoslo por WhatsApp en cualquier momento. Negarte no afecta tus cotizaciones, pedidos ni facturas.`,
      },
    ],
  },
  {
    id: "compartir",
    title: "4. Con quién compartimos tus datos",
    blocks: [
      { p: "No vendemos ni rentamos tus datos personales. Solo los compartimos en estos casos:" },
      {
        list: [
          "Con autoridades, como el Servicio de Administración Tributaria (SAT), cuando la ley lo exige.",
          "Con empresas de paquetería, para entregar tu pedido: solo el nombre, el teléfono y el domicilio de entrega.",
        ],
      },
      {
        p: "Estas transferencias no requieren tu consentimiento, porque son necesarias para cumplir la ley o el pedido que nos haces.",
      },
      {
        p: "También usamos proveedores de tecnología que tratan datos por nuestra cuenta y solo para prestarnos su servicio: mensajería (WhatsApp), alojamiento del sitio y de nuestras bases de datos, inicio de sesión de tu cuenta, verificación contra robots (Cloudflare Turnstile), correo electrónico, Google si eliges entrar con tu cuenta de Google, Google Maps para buscar tu dirección de entrega y mostrarla en el mapa, Google Analytics para medir las visitas del sitio, y la plataforma y el modelo de inteligencia artificial que dan servicio al chat. Algunos de estos proveedores están fuera de México.",
      },
    ],
  },
  {
    id: "chat",
    title: "5. El chat con Marti",
    blocks: [
      {
        p: "Marti es un asesor automatizado, basado en inteligencia artificial, que responde preguntas sobre productos y cotizaciones. Sus respuestas son orientativas: los precios, la existencia y las condiciones se confirman con un asesor de VALMARTI.",
      },
      {
        p: "Mientras tengas la pestaña abierta, la conversación se guarda en tu navegador para que no se pierda al cambiar de página. Se borra al cerrar la pestaña. Los mensajes también se envían a nuestros proveedores del chat para generar la respuesta y dar seguimiento a tu solicitud.",
      },
    ],
  },
  {
    id: "arco",
    title: "6. Tus derechos ARCO",
    blocks: [
      {
        p: "Tienes derecho a saber qué datos tenemos y cómo los usamos (Acceso), a corregirlos si son incorrectos o están incompletos (Rectificación), a pedir que los eliminemos (Cancelación) y a oponerte a usos específicos (Oposición).",
      },
      { p: `Para ejercerlos, envía un correo a ${privacyEmail} con esta información:` },
      {
        list: [
          "Tu nombre y un medio para responderte.",
          "Una copia de tu identificación oficial o, si actúas en nombre de alguien más, el documento que acredite tu representación.",
          "Qué derecho quieres ejercer y sobre qué datos.",
          "Cualquier documento que ayude a ubicar tus datos, como un número de cotización o de pedido.",
        ],
      },
      {
        p: "Te responderemos en un máximo de 20 días hábiles desde que recibamos tu solicitud completa. Si es procedente, la haremos efectiva dentro de los 15 días hábiles siguientes. Hay datos que debemos conservar por obligación legal, como los de facturación.",
      },
    ],
  },
  {
    id: "revocar",
    title: "7. Revocar tu consentimiento o limitar el uso de tus datos",
    blocks: [
      {
        p: `Puedes revocar el consentimiento que nos diste o pedir que dejemos de enviarte publicidad escribiendo a ${privacyEmail} o por WhatsApp. Te confirmaremos la atención de tu solicitud por el mismo medio.`,
      },
      {
        p: "También puedes inscribirte en el Registro Público para Evitar Publicidad (REPEP) de la Procuraduría Federal del Consumidor.",
      },
    ],
  },
  {
    id: "cookies",
    title: "8. Cookies y tecnologías similares",
    blocks: [
      {
        p: "Este sitio no usa cookies de publicidad. Usa Google Analytics para saber cuántas personas lo visitan, de dónde llegan y qué páginas y productos ven: Google guarda cookies con un identificador de tu navegador y recibe datos técnicos como el tipo de dispositivo, la ciudad aproximada y las páginas que abres. No le enviamos tu nombre, correo, teléfono ni el contenido de tus cotizaciones; solo qué productos ves, agregas o cotizas y sus importes. Puedes bloquear estas cookies en tu navegador o con el complemento de inhabilitación de Google Analytics, y el sitio sigue funcionando igual. Guarda en tu navegador los productos de tu carrito, hasta que los quites, y la conversación del chat mientras la pestaña está abierta. Esos datos no salen de tu equipo hasta que solicitas una cotización.",
      },
      {
        p: "Si entras a tu cuenta, guardamos una cookie de sesión para que no tengas que entrar en cada página. Se borra al cerrar sesión. Los formularios para entrar, para cotizar y de contacto usan Cloudflare Turnstile, que revisa señales técnicas de tu navegador para distinguir a una persona de un robot, sin mostrarte publicidad. La pantalla para entrar carga el botón oficial de Google, que puede usar sus propias cookies y se rige por el aviso de privacidad de Google.",
      },
      {
        p: "La sección Sucursal y el paso de envío del pago muestran mapas de Google Maps; al escribir tu dirección en ese paso, lo que escribes se envía a Google para sugerirte direcciones, y el sitio tiene enlaces a WhatsApp, Facebook, Instagram y TikTok. Esos servicios pueden usar sus propias cookies cuando cargas el mapa o abres sus enlaces, y se rigen por sus propios avisos de privacidad.",
      },
    ],
  },
  {
    id: "menores",
    title: "9. Menores de edad",
    blocks: [
      {
        p: "Nuestros productos están dirigidos a negocios y personas mayores de edad. No recabamos de forma intencional datos de menores de 18 años.",
      },
    ],
  },
  {
    id: "cambios",
    title: "10. Cambios a este aviso",
    blocks: [
      {
        p: "Podemos actualizar este aviso por cambios en la ley, en nuestros servicios o en nuestra forma de operar; por ejemplo, cuando VALMARTI se constituya como empresa. Publicaremos cualquier cambio en esta página, con la fecha de la última actualización.",
      },
      {
        p: "Si consideras que tu derecho a la protección de datos personales fue vulnerado, puedes acudir a la autoridad competente en la materia.",
      },
    ],
  },
];
