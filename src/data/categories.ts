import type { LucideIcon } from "lucide-react";
import {
  Beaker,
  Box,
  CircleDot,
  Droplets,
  FlaskConical,
  Layers,
  Palette,
  Shirt,
  Sparkles,
  Sun,
  Waves,
} from "lucide-react";

export type Category = {
  id: string;
  /** Categoría del catálogo a la que lleva "Ver catálogo" (slug de `catalogCategories`). */
  catalogSlug: string;
  name: string;
  description: string;
  examples: string[];
  icon: LucideIcon;
  /** Las líneas insignia se muestran más grandes y con fotografía. */
  /** image mide 1200 px e imageSmall 640 px; el navegador elige según la pantalla. position: punto de la imagen que se conserva al recortarla (CSS object-position). */
  featured?: { image: string; imageSmall: string; alt: string; position?: string };
  /** Chips como círculos de color reales (solo colorantes). */
  swatches?: { name: string; color: string }[];
};

// Tonos de muestra de los colorantes en polvo (colores de producto, no de marca).
export const colorantSwatches = [
  { name: "Amarillo Huevo", color: "#F5B700" },
  { name: "Azul", color: "#1F5FD6" },
  { name: "Rosa Brillante", color: "#F0257F" },
  { name: "Verde Esmeralda", color: "#0B8A4D" },
  { name: "Violeta", color: "#7A3FC4" },
  { name: "Verde Fluorescente", color: "#7CF21C" },
];

export const categories: Category[] = [
  {
    id: "esencias-hidrosolubles",
    catalogSlug: "esencias-hidrosolubles",
    name: "Esencias hidrosolubles",
    description: "Más de 180 aromas por litro para detergentes, suavizantes y multiusos.",
    examples: ["Lavanda", "Bambú", "Brisa Marina", "Coco", "Canela"],
    icon: Droplets,
    featured: {
      image: "/images/esencias-hidrosolubles-1200.webp",
      imageSmall: "/images/esencias-hidrosolubles-640.webp",
      alt: "Química con bata de laboratorio oliendo un frasco de esencia, frente a repisas con esencias de colores",
      position: "50% 25%",
    },
  },
  {
    id: "esencias-corazon",
    catalogSlug: "esencias-corazon",
    name: "Esencias corazón",
    description: "Fragancias concentradas de alto rendimiento.",
    examples: ["Vainilla", "Almendras", "Cítricos", "Jazmín"],
    icon: Sparkles,
  },
  {
    id: "perlas-aromaticas",
    catalogSlug: "perlas-aromaticas",
    name: "Perlas aromáticas",
    description: "Perlas de aroma para ropa.",
    examples: ["Fresca Lavanda", "Limón", "Manzana Verde"],
    icon: CircleDot,
  },
  {
    id: "colorantes-en-polvo",
    catalogSlug: "colores-en-polvo",
    name: "Colorantes en polvo",
    description: "12 tonos industriales por kilo.",
    examples: colorantSwatches.map((s) => s.name),
    swatches: colorantSwatches,
    icon: Palette,
    featured: {
      image: "/images/colorantes-en-polvo-1200.webp",
      imageSmall: "/images/colorantes-en-polvo-640.webp",
      alt: "Químico con bata y guantes tomando pigmento azul con una espátula, junto a montones de pigmento amarillo, rosa, verde, violeta y verde fluorescente",
      position: "50% 70%",
    },
  },
  {
    id: "suavizantes-de-telas",
    catalogSlug: "suavizantes-y-acondicionadores",
    name: "Suavizantes de telas",
    description: "Bases y activos para formular suavizante.",
    examples: ["Polímero para suavizante", "Quartamin 60 (Q60)", "Suavipasta Premium", "Emulsión de Silicón"],
    icon: Shirt,
  },
  {
    id: "tensoactivos-y-bases",
    catalogSlug: "tensoactivos-y-emulsificantes",
    name: "Tensoactivos y bases",
    description: "La base limpiadora de tus fórmulas.",
    examples: ["Lauril Less 28 %", "Lauril N70", "ADBS 96 % Lineal", "Betaína", "Amida de Coco", "Óxido de Amina"],
    icon: Layers,
  },
  {
    id: "espesantes-y-aditivos",
    catalogSlug: "espesantes-y-estabilizantes",
    name: "Espesantes y aditivos",
    description: "Textura, estabilidad y acabado.",
    examples: [
      "Carbopol",
      "Estocogel (PEG-150)",
      "EDTA",
      "Glicerina USP",
      "Trietanolamina (TEA)",
      "Nacarante",
      "Antiespumante",
    ],
    icon: Beaker,
  },
  {
    id: "solventes-y-alcoholes",
    catalogSlug: "solventes-y-alcoholes",
    name: "Solventes y alcoholes",
    description: "Solventes para limpieza y desinfección.",
    examples: [
      "Alcohol Isopropílico",
      "Alcohol Etílico de Caña",
      "Butil Cellosolve",
      "Aceite de Pino 55 %",
      "Aceite Mineral",
    ],
    icon: FlaskConical,
  },
  {
    id: "blanqueadores-y-alcalis",
    catalogSlug: "alcalinos-cloro-y-oxidantes",
    name: "Blanqueadores y álcalis",
    description: "Blanqueo, desmanchado y limpieza pesada.",
    examples: [
      "Hipoclorito de Sodio 13 %",
      "Sosa en Escamas",
      "Sosa Líquida 50 %",
      "Percarbonato de Sodio",
      "Peróxido",
      "Tinopal",
    ],
    icon: Sun,
  },
  {
    id: "quimicos-para-alberca",
    catalogSlug: "alcalinos-cloro-y-oxidantes",
    name: "Químicos para alberca",
    description: "Mantenimiento y desinfección del agua.",
    examples: ['Pastillas de Ácido Tricloro 1" y 3"', "Hipoclorito de Sodio"],
    icon: Waves,
  },
  {
    id: "jabones-y-detergentes-en-polvo",
    catalogSlug: "detergentes-en-polvo",
    name: "Jabones y detergentes en polvo",
    description: "Polvos listos para envasar o formular.",
    examples: ["Jabón quitamanchas tipo oxígeno activo", "Jabón quitamanchas en polvo", "Jabón Potásico"],
    icon: Box,
  },
];
