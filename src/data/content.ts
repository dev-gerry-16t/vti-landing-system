import type { LucideIcon } from "lucide-react";
import {
  Bath,
  Droplets,
  HeartHandshake,
  Microscope,
  PackageCheck,
  ShieldCheck,
  SprayCan,
  Store,
  Truck,
  WashingMachine,
  Waves,
} from "lucide-react";

export const navLinks = [
  { id: "productos", label: "Productos" },
  { id: "mayoreo", label: "Mayoreo" },
  { id: "industrias", label: "Industrias" },
  { id: "como-comprar", label: "Cómo comprar" },
  { id: "sucursal", label: "Sucursal" },
  { id: "preguntas", label: "Preguntas" },
  { id: "contacto", label: "Contacto" },
] as const;

export const stats = [
  { value: "+180", label: "aromas hidrosolubles" },
  { value: "70", label: "esencias corazón" },
  { value: "+300", label: "productos en catálogo" },
  { value: "Todo México", label: "cobertura de envío" },
];

export const pricingPlans = [
  {
    id: "menudeo",
    name: "Menudeo",
    summary: "Por litro o kilo, ideal para emprendedores y pruebas de fórmula.",
    points: [
      "Venta por litro o kilo",
      "Pedido mínimo de materia prima líquida: 20 L",
    ],
    highlighted: false,
  },
  {
    id: "mayoreo",
    name: "Mayoreo",
    summary: "Presentaciones en tambo, olla, bulto, cuñete, cubeta y contenedor de 1 tonelada (20 a 1,000 kg/L).",
    points: [
      "Tambo, olla, bulto, cuñete y cubeta",
      "Contenedor de 1,000 L (1 tonelada)",
      "Precio unitario preferente por volumen",
    ],
    highlighted: true,
  },
];

/**
 * Productos de la lista del hero (spec 016): 3 de menudeo y 2 de mayoreo, por SKU.
 * Si un SKU deja de estar publicado se salta; con menos de 3 la esfera se queda sola.
 */
export const heroPicks = ["EH-0109-1LTS", "CP-0265-1KG", "MT-0306-1LTS", "MU-0298-20KG", "MS-0287-200LTS"];

/** Envase a cambio: como un refresco retornable, si el cliente trae su envase solo paga el producto. */
export const returnableContainers = {
  title: "Trae tu envase y paga solo el producto",
  text: "Si traes tu tambo, olla o porrón a nuestra sucursal, te cobramos solo el producto, sin el envase. Así tu precio baja en cada recompra.",
  containers: ["Tambos", "Ollas", "Porrones"],
};

export const industries: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Droplets, title: "Detergentes y suavizantes", text: "Bases, aromas y color para ropa y trastes." },
  { icon: SprayCan, title: "Limpiadores multiusos y desinfectantes", text: "Insumos para pisos, superficies y baños." },
  { icon: Bath, title: "Cuidado personal", text: "Shampoo, jabón líquido y más." },
  { icon: WashingMachine, title: "Lavanderías y negocios a granel", text: "Producto por litro para venta diaria." },
  { icon: Waves, title: "Albercas", text: "Químicos para mantener el agua limpia." },
  { icon: Store, title: "Distribuidores y revendedores", text: "Volumen y precio preferente para tu zona." },
];

export const pillars: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: ShieldCheck, title: "Confiable", text: "Calidad constante, lote tras lote." },
  {
    icon: Microscope,
    title: "Experta",
    text: "Conocemos la química detrás de cada producto y te asesoramos en tu fórmula.",
  },
  { icon: HeartHandshake, title: "Cercana", text: "Trato directo y respuesta rápida por WhatsApp." },
  {
    icon: Truck,
    title: "Envíos seguros",
    text: "Distribuimos a nivel nacional con altos estándares de calidad y seguridad en la entrega.",
  },
];

export const steps = [
  {
    title: "Escríbenos por WhatsApp",
    text: "Dinos qué producto, presentación y cantidad necesitas.",
  },
  { title: "Recibe tu cotización", text: "Precio, disponibilidad y costo de envío." },
  { title: "Recibe tu pedido", text: "Enviamos a todo México [tiempo estimado por confirmar]." },
];

export const shippingPoints: { icon: LucideIcon; text: string }[] = [
  { icon: Truck, text: "Paquetería nacional" },
  { icon: PackageCheck, text: "Entregas de volumen para mayoreo" },
  { icon: ShieldCheck, text: "Empaque seguro para químicos" },
];

// Placeholders: reemplazar con testimonios reales. No inventar reseñas ni calificaciones.
export const testimonials = [
  { quote: "[Testimonio de cliente real]", name: "[Nombre del cliente]", business: "[Tipo de negocio]", city: "[Ciudad]" },
  { quote: "[Testimonio de cliente real]", name: "[Nombre del cliente]", business: "[Tipo de negocio]", city: "[Ciudad]" },
  { quote: "[Testimonio de cliente real]", name: "[Nombre del cliente]", business: "[Tipo de negocio]", city: "[Ciudad]" },
];

export const faqs = [
  {
    q: "¿Venden al menudeo o solo mayoreo?",
    a: "Ambos: por litro/kilo y en tambo, olla, bulto, cubeta o contenedor de 1,000 L.",
  },
  {
    q: "¿Cuál es el pedido mínimo?",
    a: "Materia prima líquida desde 20 L al menudeo. [Confirmar mínimos de esencias y colores].",
  },
  {
    q: "¿Hacen envíos a todo México?",
    a: "Sí, distribuimos a nivel nacional. [Tiempos y costos por confirmar].",
  },
  {
    q: "¿Puedo traer mi propio tambo, olla o porrón?",
    a: "Sí. Si traes tu envase a la sucursal en Av. Acueducto 35, Panorámica, Ecatepec, te cobramos solo el producto y obtienes un precio más bajo.",
  },
  { q: "¿Los precios incluyen IVA?", a: "La materia prima se cotiza antes de IVA." },
  {
    q: "¿Me pueden asesorar con mi fórmula?",
    a: "Sí, nuestro equipo te orienta sobre qué insumos usar y en qué proporción.",
  },
  {
    q: "¿Tienen fichas técnicas u hojas de seguridad?",
    a: "[Confirmar disponibilidad].",
  },
];
