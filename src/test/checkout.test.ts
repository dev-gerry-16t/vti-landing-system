import { describe, expect, it } from "vitest";

import { localDateTimeValue } from "@/components/checkout/shared";
import { addressLine, localPhone, parseCheckout } from "@/lib/checkout";
import { parseOrderDetail, parseOrders } from "@/lib/client-orders";

const open = {
  state: "REJECTED",
  can_submit_late: false,
  quote: {
    folio: "COT-2026-0030",
    contact_name: "Ana López",
    created_at: "2026-12-20T16:00:00Z",
    valid_until: "2026-12-27T16:00:00Z",
    subtotal: "1000",
    tax: 160,
    total: 1160,
    currency: "MXN",
    items: [
      { product: "Ácido cítrico", presentation: "25 kg", quantity: 2, unit_price: 500, line_subtotal: 1000, line_tax: 160 },
    ],
  },
  account: { bank_name: "BBVA", account_holder: "VALMARTI", account_number: "123", clabe: "012180001234567890" },
  options: {
    methods: [
      { code: "PICKUP", name: "Recoger en sucursal", description: "", requires_address: false },
      { code: "PARCEL", name: "Paquetería", description: "", requires_address: true },
      { code: "FREIGHT_COLLECT", name: "Fletera", description: "", requires_address: true },
    ],
    delivery_fee_mode: "FIXED",
    delivery_fee: 150,
    delivery_radius_km: "10",
    same_day_enabled: true,
    same_day_cutoff: "12:00",
  },
  checkout: {
    fulfillment: "FREIGHT_COLLECT",
    freight_service: "OCURRE",
    pickup_name: null,
    address: {
      recipient_name: "Ana López",
      recipient_phone: "+525512345678",
      street: null,
      postal_code: "64000",
      municipality: "Monterrey",
      state: "Nuevo León",
      references: null,
    },
    delivery_fee: 0,
    delivery_tax: 0,
    amount_due: 1160,
    freight_quote_requested_at: "2026-12-21T16:00:00Z",
    freight_quotes: [{ service: "OCURRE", carrier_name: "Tres Guerras", amount: "300", quoted_at: "2026-12-21T18:00:00Z" }],
  },
  last_attempt: { status: "REJECTED", submitted_at: "2026-12-21T17:00:00Z", rejection_reason: "El monto no llegó" },
};

describe("parseCheckout", () => {
  it("lee un checkout con entrega guardada", () => {
    const view = parseCheckout(open);
    if (!("quote" in view)) throw new Error("debería traer la cotización");
    expect(view.state).toBe("REJECTED");
    expect(view.quote.subtotal).toBe(1000);
    expect(view.quote.items[0].lineTotal).toBe(1160);
    // Formas desconocidas por la landing se descartan.
    expect(view.options.methods.map((m) => m.code)).toEqual(["PICKUP", "FREIGHT_COLLECT"]);
    expect(view.checkout?.address?.recipientPhone).toBe("5512345678");
    expect(view.checkout?.freightQuotes).toEqual([
      { service: "OCURRE", carrierName: "Tres Guerras", amount: 300, quotedAt: "2026-12-21T18:00:00Z" },
    ]);
    expect(view.lastAttempt?.rejectionReason).toBe("El monto no llegó");
    expect(view.options.deliveryRadiusKm).toBe(10);
  });

  it("pagado solo trae el folio del pedido", () => {
    expect(parseCheckout({ state: "PAID", order_folio: "VAL-2026-0002" })).toEqual({ state: "PAID", orderFolio: "VAL-2026-0002" });
  });

  it("cancelada trae el folio de la cotización", () => {
    expect(parseCheckout({ state: "CANCELLED", folio: "COT-1" })).toEqual({ state: "CANCELLED", folio: "COT-1" });
  });

  it("lo desconocido o vacío es NOT_FOUND", () => {
    expect(parseCheckout(null)).toEqual({ state: "NOT_FOUND" });
    expect(parseCheckout({ state: "OTRO" })).toEqual({ state: "NOT_FOUND" });
  });

  it("sin entrega guardada, checkout es null", () => {
    const view = parseCheckout({ ...open, state: "OPEN", checkout: null, last_attempt: null });
    if (!("quote" in view)) throw new Error("debería traer la cotización");
    expect(view.checkout).toBeNull();
    expect(view.lastAttempt).toBeNull();
  });
});

describe("formatos del checkout", () => {
  it("teléfono a 10 dígitos", () => {
    expect(localPhone("+525512345678")).toBe("5512345678");
    expect(localPhone("5512345678")).toBe("5512345678");
  });

  it("dirección en una línea, sin calle en ocurre", () => {
    const view = parseCheckout(open);
    if (!("quote" in view) || !view.checkout?.address) throw new Error("debería traer dirección");
    expect(addressLine(view.checkout.address)).toBe("CP 64000, Monterrey, Nuevo León");
  });

  it("fecha y hora para datetime-local en la Ciudad de México", () => {
    expect(localDateTimeValue(new Date("2026-12-27T16:00:00Z"))).toBe("2026-12-27T10:00");
  });
});

describe("Mis pedidos", () => {
  it("lista descarta filas sin folio", () => {
    const orders = parseOrders([
      { folio: "VAL-2026-0002", status: "SHIPPED", status_name: "Enviado", total: "1160", quote_folio: "COT-1", freight_service: "HOME" },
      { status: "PREPARING" },
    ]);
    expect(orders).toHaveLength(1);
    expect(orders[0]).toMatchObject({ folio: "VAL-2026-0002", status: "SHIPPED", total: 1160, freightService: "HOME" });
  });

  it("detalle con envío y guía", () => {
    const order = parseOrderDetail({
      folio: "VAL-2026-0002",
      status: "SHIPPED",
      status_name: "Enviado",
      subtotal: 1000,
      tax: 160,
      shipping_cost: 0,
      total: 1160,
      items: [],
      payment: { paid_at: "2026-12-22T16:00:00Z", amount: 1160, method: "Transferencia" },
      fulfillment: "FREIGHT_COLLECT",
      address: null,
      shipments: [
        { id: "s1", carrier_name: "Tres Guerras", tracking_number: "TG1", freight_cost: "350", freight_paid_by: "CUSTOMER", packages_count: null, status: "IN_TRANSIT", has_label: true },
      ],
      history: [{ status: "PREPARING", status_name: "En preparación", changed_at: "2026-12-22T16:00:00Z" }],
      can_confirm_received: true,
    });
    expect(order?.shipments[0]).toMatchObject({ freightCost: 350, packagesCount: null, hasLabel: true });
    expect(order?.payment?.method).toBe("Transferencia");
    expect(order?.canConfirmReceived).toBe(true);
  });

  it("detalle nulo cuando no es de la cuenta", () => {
    expect(parseOrderDetail(null)).toBeNull();
  });
});
