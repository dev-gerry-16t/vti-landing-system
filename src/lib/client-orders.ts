/** Mis pedidos (spec 020): forma de `my_orders` y `my_order`. Puro, sin Supabase. */

import { parseAddress, type CheckoutAddress, type DeliveryZone, type FreightService } from "@/lib/checkout";

export type OrderStatus = "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export type ClientOrder = {
  folio: string;
  createdAt: string;
  status: OrderStatus;
  statusName: string;
  fulfillmentName: string;
  freightService: FreightService | null;
  total: number;
  quoteFolio: string;
  shipmentStatus: string;
};

export type OrderShipment = {
  id: string;
  carrierName: string;
  trackingNumber: string;
  freightCost: number | null;
  freightPaidBy: string;
  packagesCount: number | null;
  status: string;
  statusName: string;
  hasLabel: boolean;
};

export type ClientOrderDetail = ClientOrder & {
  subtotal: number;
  tax: number;
  shippingCost: number;
  shippingTax: number;
  items: { sku: string; product: string; presentation: string; quantity: number; unitPrice: number; lineTotal: number }[];
  payment: { paidAt: string; amount: number; method: string } | null;
  fulfillment: string;
  pickupName: string;
  pickupAddress: string;
  address: CheckoutAddress | null;
  shipments: OrderShipment[];
  history: { status: string; statusName: string; changedAt: string }[];
  canConfirmReceived: boolean;
  deliveryZone: DeliveryZone | null;
  /** Fletera elegida en el checkout (spec 048 de la base). */
  carrierName: string;
  /** «Yo mando mi guía» en preparación: el cliente puede subir o cambiar su guía. */
  canUploadLabel: boolean;
};

const text = (value: unknown) => (typeof value === "string" ? value : "");
const number = (value: unknown) => {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? n : 0;
};
const maybeNumber = (value: unknown) => (value === null || value === undefined || value === "" ? null : number(value));
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
const list = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? value.map(record) : []);

const statuses: OrderStatus[] = ["PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"];
const status = (value: unknown): OrderStatus => (statuses.includes(value as OrderStatus) ? (value as OrderStatus) : "PREPARING");
const freight = (value: unknown): FreightService | null => (value === "OCURRE" || value === "HOME" ? value : null);

function parseOrder(r: Record<string, unknown>): ClientOrder {
  return {
    folio: text(r.folio),
    createdAt: text(r.created_at),
    status: status(r.status),
    statusName: text(r.status_name),
    fulfillmentName: text(r.fulfillment_name),
    freightService: freight(r.freight_service),
    total: number(r.total),
    quoteFolio: text(r.quote_folio),
    shipmentStatus: text(r.shipment_status),
  };
}

/** Filas de `my_orders()`; descarta las que no tengan folio. */
export function parseOrders(rows: unknown): ClientOrder[] {
  return list(rows).filter((r) => text(r.folio)).map(parseOrder);
}

/** Respuesta de `my_order(folio)`; null si no es de la cuenta o no existe. */
export function parseOrderDetail(raw: unknown): ClientOrderDetail | null {
  const r = record(raw);
  if (!text(r.folio)) return null;
  const payment = r.payment ? record(r.payment) : null;
  return {
    ...parseOrder(r),
    subtotal: number(r.subtotal),
    tax: number(r.tax),
    shippingCost: number(r.shipping_cost),
    shippingTax: number(r.shipping_tax),
    items: list(r.items).map((i) => ({
      sku: text(i.sku),
      product: text(i.product),
      presentation: text(i.presentation),
      quantity: number(i.quantity),
      unitPrice: number(i.unit_price),
      lineTotal: Math.round((number(i.line_subtotal) + number(i.line_tax)) * 100) / 100,
    })),
    payment: payment ? { paidAt: text(payment.paid_at), amount: number(payment.amount), method: text(payment.method) } : null,
    fulfillment: text(r.fulfillment),
    pickupName: text(r.pickup_name),
    pickupAddress: text(r.pickup_address),
    address: parseAddress(r.address),
    shipments: list(r.shipments).map((s) => ({
      id: text(s.id),
      carrierName: text(s.carrier_name),
      trackingNumber: text(s.tracking_number),
      freightCost: maybeNumber(s.freight_cost),
      freightPaidBy: text(s.freight_paid_by),
      packagesCount: maybeNumber(s.packages_count),
      status: text(s.status),
      statusName: text(s.status_name),
      hasLabel: s.has_label === true,
    })),
    history: list(r.history).map((h) => ({
      status: text(h.status),
      statusName: text(h.status_name),
      changedAt: text(h.changed_at),
    })),
    canConfirmReceived: r.can_confirm_received === true,
    deliveryZone: r.delivery_zone === "LOCAL" || r.delivery_zone === "METRO" || r.delivery_zone === "NATIONAL" ? r.delivery_zone : null,
    carrierName: text(r.carrier_name),
    canUploadLabel: r.can_upload_label === true,
  };
}

export const shipmentStatusName: Record<string, string> = {
  PENDING: "Por entregar a la fletera",
  HANDED_OVER: "Entregado a la fletera",
  IN_TRANSIT: "En camino",
  DELIVERED: "Entregado",
};
