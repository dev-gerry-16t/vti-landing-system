import type { CartItem } from "@/lib/cart";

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
