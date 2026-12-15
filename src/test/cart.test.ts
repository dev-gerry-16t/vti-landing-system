import { describe, expect, it } from "vitest";

import { addItem, cartMessage, cartQuantity, parseCart, removeItem, setQuantity, subtotal, type CartItem } from "@/lib/cart";

const item = (sku: string, precio: number, quantity = 1): CartItem => ({
  sku,
  quantity,
  nombre: `Producto ${sku}`,
  presentacion: "Litro · 1 Lt",
  categoria: "Esencias hidrosolubles",
  precio,
  imagen: "",
  href: `/catalogo/x/${sku}/y`,
  addedAt: "2026-12-15T10:00:00.000Z",
});

describe("carrito", () => {
  it("suma la cantidad del mismo SKU y conserva un renglón", () => {
    const items = addItem(addItem([], item("A", 10, 2)), item("A", 12, 3));
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ sku: "A", quantity: 5, precio: 12, addedAt: "2026-12-15T10:00:00.000Z" });
  });

  it("limita la cantidad a enteros de 1 a 999", () => {
    expect(cartQuantity(0)).toBe(1);
    expect(cartQuantity(2.7)).toBe(2);
    expect(cartQuantity(5000)).toBe(999);
    expect(cartQuantity(Number.NaN)).toBe(1);
    expect(addItem([item("A", 1, 998)], item("A", 1, 5))[0]!.quantity).toBe(999);
    expect(setQuantity([item("A", 1)], "A", -3)[0]!.quantity).toBe(1);
  });

  it("quita un renglón", () => {
    expect(removeItem([item("A", 1), item("B", 2)], "A").map((i) => i.sku)).toEqual(["B"]);
  });

  it("calcula el subtotal en centavos", () => {
    expect(subtotal([item("A", 0.1, 3), item("B", 0.2, 1)])).toBe(0.5);
    expect(subtotal([item("A", 240, 2), item("B", 17600.5, 1)])).toBe(18080.5);
  });

  it("ignora lo guardado que no tiene forma de carrito", () => {
    expect(parseCart(null)).toEqual([]);
    expect(parseCart("no es json")).toEqual([]);
    expect(parseCart(JSON.stringify({ sku: "A" }))).toEqual([]);
    const parsed = parseCart(JSON.stringify([{ sku: "A", precio: 5, quantity: 1500 }, { precio: 3 }]));
    expect(parsed).toHaveLength(1);
    expect(parsed[0]).toMatchObject({ sku: "A", quantity: 999, nombre: "A" });
  });

  it("arma el mensaje de WhatsApp con todos los renglones", () => {
    expect(cartMessage([item("A", 1, 2), item("B", 1)])).toBe(
      "Hola VALMARTI, me interesa cotizar estos productos:\n1. Producto A, Litro · 1 Lt (SKU A): 2 pieza(s)\n2. Producto B, Litro · 1 Lt (SKU B): 1 pieza(s)",
    );
  });
});
