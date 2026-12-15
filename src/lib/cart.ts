/** Carrito del navegador: renglones y cuentas puras, sin acceso a `localStorage` (ver `cart-store.ts`). */

export const MAX_QUANTITY = 999;

export type CartItem = {
  sku: string;
  quantity: number;
  /** Foto para mostrar. La cotización usa el precio vigente de la base. */
  nombre: string;
  presentacion: string;
  categoria: string;
  precio: number;
  imagen: string;
  href: string;
  addedAt: string;
};

/** Lo que responde `POST /api/carrito` por cada SKU que sigue publicado. */
export type CartCheck = Pick<CartItem, "nombre" | "presentacion" | "categoria" | "precio" | "imagen" | "href">;

/** Cantidad entera de 1 a 999 piezas. */
export const cartQuantity = (value: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.floor(Number.isFinite(value) ? value : 1)));

/** Un SKU aparece una sola vez: agregarlo otra vez suma la cantidad. */
export function addItem(items: CartItem[], item: CartItem): CartItem[] {
  const existing = items.find((entry) => entry.sku === item.sku);
  if (!existing) return [...items, { ...item, quantity: cartQuantity(item.quantity) }];
  return items.map((entry) =>
    entry.sku === item.sku
      ? { ...entry, ...item, addedAt: entry.addedAt, quantity: cartQuantity(entry.quantity + item.quantity) }
      : entry,
  );
}

export const setQuantity = (items: CartItem[], sku: string, quantity: number): CartItem[] =>
  items.map((entry) => (entry.sku === sku ? { ...entry, quantity: cartQuantity(quantity) } : entry));

export const removeItem = (items: CartItem[], sku: string): CartItem[] => items.filter((entry) => entry.sku !== sku);

/** Subtotal en pesos, sumado en centavos para no arrastrar errores de punto flotante. */
export const subtotal = (items: Pick<CartItem, "precio" | "quantity">[]) =>
  items.reduce((total, item) => total + Math.round(item.precio * 100) * item.quantity, 0) / 100;

/** Lee lo guardado y descarta lo que no tenga forma de renglón. */
export function parseCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((value) => {
      if (!value || typeof value !== "object") return [];
      const v = value as Record<string, unknown>;
      if (typeof v.sku !== "string" || !v.sku || typeof v.precio !== "number") return [];
      const text = (key: string) => (typeof v[key] === "string" ? (v[key] as string) : "");
      return [
        {
          sku: v.sku,
          quantity: cartQuantity(typeof v.quantity === "number" ? v.quantity : 1),
          nombre: text("nombre") || v.sku,
          presentacion: text("presentacion"),
          categoria: text("categoria"),
          precio: v.precio,
          imagen: text("imagen"),
          href: text("href"),
          addedAt: text("addedAt") || new Date(0).toISOString(),
        },
      ];
    });
  } catch {
    return [];
  }
}

/** Mensaje de WhatsApp con todo el carrito, mientras no exista la cotización en la base (spec 002). */
export function cartMessage(items: CartItem[]) {
  const lines = items.map(
    (item, i) => `${i + 1}. ${item.nombre}, ${item.presentacion} (SKU ${item.sku}): ${item.quantity} pieza(s)`,
  );
  return ["Hola VALMARTI, me interesa cotizar estos productos:", ...lines].join("\n");
}
