// Aromas del carrusel. Cada uno lleva un degradado suave que evoca el aroma y abre la ficha de su
// esencia hidrosoluble de 1 litro en el catálogo. Basta con que el SKU exista: si el slug cambia,
// la ficha redirige a su dirección vigente.
export type Aroma = { name: string; from: string; to: string; sku: string; slug: string };

export const aromaHref = (aroma: Aroma) =>
  `/catalogo/esencias-hidrosolubles/${encodeURIComponent(aroma.sku)}/${encodeURIComponent(aroma.slug)}`;

export const aromas: Aroma[] = [
  { name: "Lavanda", from: "#E9DDF7", to: "#B79BE0", sku: "EH-0109-1LTS", slug: "esencias-hidrosolubles-lavanda-1litro" },
  { name: "Bambú", from: "#E6F2D9", to: "#9CC77A", sku: "EH-0024-1LTS", slug: "esencias-hidrosolubles-bambu-1litro" },
  { name: "Brisa Marina", from: "#DDF1F7", to: "#7FC3DA", sku: "EH-0033-1LTS", slug: "esencias-hidrosolubles-brisa-marina-1litro" },
  { name: "Coco", from: "#FBF6EC", to: "#E3D3B8", sku: "EH-0054-1LTS", slug: "esencias-hidrosolubles-coco-1litro" },
  { name: "Canela", from: "#F6E1CF", to: "#C98A5A", sku: "EH-0037-1LTS", slug: "esencias-hidrosolubles-canela-1litro" },
  { name: "Cítricos", from: "#FFF3C4", to: "#F7B733", sku: "EH-0051-1LTS", slug: "esencias-hidrosolubles-citricos-1litro" },
  { name: "Almendras", from: "#F8ECDD", to: "#D9B48A", sku: "EH-0011-1LTS", slug: "esencias-hidrosolubles-almendras-1litro" },
  { name: "Vainilla", from: "#FFF8E1", to: "#F1D58C", sku: "EH-0185-1LTS", slug: "esencias-hidrosolubles-vainilla-1litro" },
  { name: "Sandía", from: "#FFE0E3", to: "#F2707F", sku: "EH-0172-1LTS", slug: "esencias-hidrosolubles-sandia-1litro" },
  { name: "Durazno", from: "#FFE9D6", to: "#F9A56B", sku: "EH-0071-1LTS", slug: "esencias-hidrosolubles-durazno-1litro" },
  { name: "Uva", from: "#EBDDF2", to: "#8F5BB0", sku: "EH-0184-1LTS", slug: "esencias-hidrosolubles-uva-1litro" },
  { name: "Pino Fresh", from: "#DDEFE3", to: "#4E9B6E", sku: "EH-0161-1LTS", slug: "esencias-hidrosolubles-pino-fresh-1litro" },
];
