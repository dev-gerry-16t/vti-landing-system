import { Droplets, FlaskConical, Palette } from "lucide-react";

export const catalogLines = [
  { name: "Esencias", icon: Droplets, description: "El aroma de tu próxima fórmula" },
  { name: "Colorantes", icon: Palette, description: "Color que hace la diferencia" },
  {
    name: "Materia prima",
    icon: FlaskConical,
    description: "La base de grandes productos",
  },
] as const;
export const catalogCategories = [
  {
    slug: "esencias-hidrosolubles",
    name: "Esencias hidrosolubles",
    line: "Esencias",
    count: 184,
    description: "Aromas por litro para tus productos de limpieza e higiene.",
  },
  {
    slug: "esencias-corazon",
    name: "Esencias corazón",
    line: "Esencias",
    count: 70,
    description: "Fragancias concentradas para tu próxima fórmula.",
  },
  {
    slug: "perlas-aromaticas",
    name: "Perlas aromáticas",
    line: "Esencias",
    count: 8,
    description: "Encuentra el aroma que necesitas para el cuidado de la ropa.",
  },
  {
    slug: "colores-en-polvo",
    name: "Colores en polvo",
    line: "Colorantes",
    count: 12,
    description: "Doce tonos para dar identidad a tus productos.",
  },
  {
    slug: "tensoactivos-y-emulsificantes",
    name: "Tensoactivos y emulsificantes",
    line: "Materia prima",
    count: 11,
    description: "Encuentra la base limpiadora para tus formulaciones.",
  },
  {
    slug: "suavizantes-y-acondicionadores",
    name: "Suavizantes y acondicionadores",
    line: "Materia prima",
    count: 5,
    description: "Bases y activos para tus productos de cuidado textil.",
  },
  {
    slug: "espesantes-y-estabilizantes",
    name: "Espesantes y estabilizantes",
    line: "Materia prima",
    count: 5,
    description: "Insumos para la textura y estabilidad de tus fórmulas.",
  },
  {
    slug: "aditivos-y-acabados",
    name: "Aditivos y acabados",
    line: "Materia prima",
    count: 7,
    description: "Complementa el acabado de tus productos.",
  },
  {
    slug: "solventes-y-alcoholes",
    name: "Solventes y alcoholes",
    line: "Materia prima",
    count: 3,
    description: "Presentaciones al menudeo y por volumen.",
  },
  {
    slug: "alcalinos-cloro-y-oxidantes",
    name: "Alcalinos, cloro y oxidantes",
    line: "Materia prima",
    count: 8,
    description: "Insumos para limpieza, blanqueo y mantenimiento.",
  },
  {
    slug: "desinfectantes",
    name: "Desinfectantes",
    line: "Materia prima",
    count: 3,
    description: "Materia prima para tus productos de limpieza.",
  },
  {
    slug: "detergentes-en-polvo",
    name: "Detergentes en polvo",
    line: "Materia prima",
    count: 2,
    description: "Consulta las presentaciones disponibles de nuestros detergentes.",
  },
];
export const catalogCopy = {
  title: "Todo para tu próxima fórmula.",
  description: "Esencias, colorantes y materia prima. Encuentra la presentación que necesitas.",
  search: "Busca por producto, aroma o clave…",
  empty: "No encontramos ese producto.",
  emptyDescription: "Prueba con otro nombre o clave, o pregúntanos por WhatsApp.",
  priceNote:
    "Precios en MXN, antes de IVA. Sujetos a confirmación. El envío se cotiza según destino.",
  quoteNote:
    "Por ahora, solicita tu cotización por WhatsApp. Disponibilidad, envío y forma de pago se confirman con un asesor.",
};
export const catalogSorts = [
  { value: "featured", label: "Destacados" },
  { value: "name", label: "Nombre A–Z" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
];
export const featuredIds = [
  "ESH-109",
  "ESH-024",
  "ESH-033",
  "ESH-054",
  "ESH-037",
  "MP-033",
  "MP-025",
  "MP-020",
];
export const pigmentClasses: Record<string, string> = {
  "amarillo-fluorescente": "bg-pigment-yellow-bright",
  "amarillo-huevo": "bg-pigment-yellow",
  azul: "bg-pigment-blue",
  "cafe-caramelo": "bg-pigment-caramel",
  "cafe-obscuro": "bg-pigment-brown",
  negro: "bg-pigment-black",
  "rojo-purpura": "bg-pigment-red",
  "rosa-brillante": "bg-pigment-pink",
  "verde-esmeralda": "bg-pigment-green",
  "verde-fluorescente": "bg-pigment-lime",
  "verde-limon": "bg-pigment-lemon",
  violeta: "bg-pigment-violet",
};
