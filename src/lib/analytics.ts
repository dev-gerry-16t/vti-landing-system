import type { CartItem } from "@/lib/cart";
import { presentation, type Product, type Variant } from "@/lib/catalog";

/** Eventos de GA4 (spec 012). Nunca lleva datos personales: solo productos, montos y botones. */

type Params = Record<string, unknown>;
type Gtag = (command: "event", name: string, params: Params) => void;

/** Sin la etiqueta cargada (`next dev`, o en el servidor) no hace nada. */
export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as { gtag?: Gtag }).gtag;
  if (typeof gtag === "function") gtag("event", event, params);
}

type ItemSource = Pick<CartItem, "sku" | "nombre" | "categoria" | "presentacion" | "precio" | "quantity">;

const toItem = (item: ItemSource) => ({
  item_id: item.sku,
  item_name: item.nombre,
  item_category: item.categoria,
  item_variant: item.presentacion,
  price: item.precio,
  quantity: item.quantity,
});

export const itemsTotal = (items: ItemSource[]) =>
  Math.round(items.reduce((sum, i) => sum + i.precio * i.quantity, 0) * 100) / 100;

/** `view_item`, `add_to_cart` y `begin_checkout`: renglones con su total en MXN. */
export function trackItems(event: "view_item" | "add_to_cart" | "begin_checkout", items: ItemSource[]) {
  track(event, { currency: "MXN", value: itemsTotal(items), items: items.map(toItem) });
}

/** La cotización del carrito quedó guardada. */
export function trackQuoteSent(items: ItemSource[]) {
  track("generate_lead", { currency: "MXN", value: itemsTotal(items), lead_source: "web_carrito" });
}

/** El formulario «Cuéntanos qué necesitas» quedó guardado (spec 018). Se manda desde el formulario, no desde «Gracias». */
export function trackContactLead() {
  track("generate_lead", { lead_source: "formulario_contacto" });
}

/** Texto con el que se reporta un enlace a WhatsApp: su `aria-label` o su texto, en una línea. */
export function whatsAppLabel(link: Element): string {
  const label = (link.getAttribute("aria-label") || link.textContent || "").replace(/\s+/g, " ").trim();
  return label.slice(0, 100) || "sin texto";
}

/** Un escucha en el documento mide todos los enlaces a WhatsApp. Devuelve la función para quitarlo. */
export function listenWhatsAppClicks(): () => void {
  const onClick = (event: MouseEvent) => {
    const target = event.target;
    const link = target instanceof Element ? target.closest("a[href*='wa.me/']") : null;
    if (link) track("whatsapp_click", { boton: whatsAppLabel(link) });
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}

/**
 * Listas de productos que se miden con `view_item_list` y `select_item` (spec 017).
 * El id viaja como `item_list_id` y el nombre como `item_list_name`.
 */
export const PRODUCT_LISTS = {
  catalogo: "Catálogo",
  buscador: "Buscador del encabezado",
  buscador_catalogo: "Buscador del catálogo",
  hero: "Precios de hoy (portada)",
  mayoreo_portada: "Mayoreo (portada)",
  gracias: "Gracias (formulario)",
} as const;
export type ProductList = keyof typeof PRODUCT_LISTS;

/** Máximo de productos por `view_item_list`, para no mandar listas enormes. */
export const LIST_VIEW_LIMIT = 24;

type ListItem = Pick<CartItem, "sku" | "nombre" | "categoria" | "presentacion" | "precio">;

const toListItem = (list: ProductList, item: ListItem, index: number) => ({
  item_id: item.sku,
  item_name: item.nombre,
  item_category: item.categoria,
  item_variant: item.presentacion,
  price: item.precio,
  index,
  item_list_id: list,
  item_list_name: PRODUCT_LISTS[list],
});

/** Datos de lista de un producto del catálogo en la presentación que se muestra. */
export const productListItem = (product: Product, variant: Variant): ListItem => ({
  sku: variant.sku,
  nombre: product.nombre,
  categoria: product.categoria,
  presentacion: presentation(variant),
  precio: variant.precio,
});

/** Se mostró una lista de productos: manda los primeros `LIST_VIEW_LIMIT`. */
export function trackListView(list: ProductList, items: ListItem[]) {
  if (!items.length) return;
  track("view_item_list", {
    item_list_id: list,
    item_list_name: PRODUCT_LISTS[list],
    items: items.slice(0, LIST_VIEW_LIMIT).map((item, i) => toListItem(list, item, i)),
  });
}

/** El cliente tocó un producto de una lista para ver su ficha. `index` empieza en 0. */
export function trackSelectItem(list: ProductList, item: ListItem, index: number) {
  track("select_item", {
    item_list_id: list,
    item_list_name: PRODUCT_LISTS[list],
    items: [toListItem(list, item, index)],
  });
}
