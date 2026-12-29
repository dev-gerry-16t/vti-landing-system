import { describe, expect, it } from "vitest";

import { maskEmail, packagesLine, parseCheckout, parseShippingOptions } from "@/lib/checkout";
import { parseOrderDetail } from "@/lib/client-orders";
import { addressFromComponents } from "@/lib/google-maps";

describe("parseShippingOptions (spec 025)", () => {
  it("zona local: solo el reparto, gratis", () => {
    const r = parseShippingOptions({
      zone: "LOCAL",
      options: [{ fee: 0, lead_days: null, fulfillment: "DELIVERY", fee_with_tax: 0 }],
      distance_km: 1.4,
      needs_geocode: false,
      location_source: "PLACES",
    });
    expect(r).toEqual({
      zone: "LOCAL",
      locationSource: "PLACES",
      distanceKm: 1.4,
      needsGeocode: false,
      options: [{ fulfillment: "DELIVERY", fee: 0, feeWithTax: 0, leadDays: null }],
    });
  });

  it("zona metropolitana: reparto con costo y días, y guía del cliente", () => {
    const r = parseShippingOptions({
      zone: "METRO",
      options: [
        { fulfillment: "DELIVERY", fee: "120.0000", fee_with_tax: "139.20", lead_days: 3 },
        { fulfillment: "CUSTOMER_LABEL", packages: { packages: 6, weight_kg: "30.00" } },
      ],
      needs_geocode: false,
    });
    expect(r?.options).toEqual([
      { fulfillment: "DELIVERY", fee: 120, feeWithTax: 139.2, leadDays: 3 },
      { fulfillment: "CUSTOMER_LABEL", packages: { packages: 6, weightKg: 30 } },
    ]);
  });

  it("zona nacional: fleteras con sus servicios; descarta servicios y fleteras raras", () => {
    const r = parseShippingOptions({
      zone: "NATIONAL",
      needs_geocode: true,
      location_source: null,
      options: [
        {
          fulfillment: "FREIGHT_COLLECT",
          carriers: [
            { code: "TRES_GUERRAS", name: "Tres Guerras", services: ["OCURRE", "HOME", "AVION"] },
            { code: "SIN_SERVICIO", name: "Nada", services: [] },
          ],
        },
        { fulfillment: "PARCEL" },
      ],
    });
    expect(r?.needsGeocode).toBe(true);
    expect(r?.locationSource).toBeNull();
    expect(r?.options).toEqual([
      { fulfillment: "FREIGHT_COLLECT", carriers: [{ code: "TRES_GUERRAS", name: "Tres Guerras", services: ["OCURRE", "HOME"] }] },
    ]);
  });

  it("sin zona no hay respuesta", () => {
    expect(parseShippingOptions(null)).toBeNull();
    expect(parseShippingOptions({ zone: "LUNA" })).toBeNull();
  });

  it("bultos y peso en una línea", () => {
    expect(packagesLine({ packages: 6, weightKg: 30 })).toBe("6 bultos · 30 kg aprox.");
    expect(packagesLine({ packages: 1, weightKg: 4.25 })).toBe("1 bulto · 4.3 kg aprox.");
  });
});

describe("checkout con zona y guía", () => {
  it("lee zona, fletera, días, bultos y coordenadas", () => {
    const view = parseCheckout({
      state: "OPEN",
      quote: { folio: "COT-2026-0025", items: [] },
      account: {},
      options: { methods: [{ code: "CUSTOMER_LABEL", name: "Yo mando mi guía" }] },
      checkout: {
        fulfillment: "CUSTOMER_LABEL",
        delivery_zone: "NATIONAL",
        carrier_code: null,
        carrier_name: null,
        lead_days: null,
        packages: { packages: 6, weight_kg: 30 },
        address: { postal_code: "64000", latitude: "25.6714", longitude: -100.309 },
      },
    });
    if (!("checkout" in view) || !view.checkout) throw new Error("sin checkout");
    expect(view.options.methods.map((m) => m.code)).toEqual(["CUSTOMER_LABEL"]);
    expect(view.checkout.fulfillment).toBe("CUSTOMER_LABEL");
    expect(view.checkout.deliveryZone).toBe("NATIONAL");
    expect(view.checkout.leadDays).toBeNull();
    expect(view.checkout.packages).toEqual({ packages: 6, weightKg: 30 });
    expect(view.checkout.address?.latitude).toBe(25.6714);
    expect(view.checkout.address?.longitude).toBe(-100.309);
  });

  it("dirección sin coordenadas", () => {
    const view = parseCheckout({
      state: "OPEN",
      quote: { items: [] },
      checkout: { fulfillment: "DELIVERY", delivery_zone: "METRO", lead_days: 3, address: { postal_code: "54000", latitude: null } },
    });
    if (!("checkout" in view) || !view.checkout) throw new Error("sin checkout");
    expect(view.checkout.leadDays).toBe(3);
    expect(view.checkout.address?.latitude).toBeNull();
  });
});

describe("dirección de Google", () => {
  it("calle, número, colonia, CP, municipio y estado", () => {
    const address = addressFromComponents([
      { longText: "Avenida Insurgentes Sur", shortText: "Av. Insurgentes Sur", types: ["route"] },
      { longText: "1602", shortText: "1602", types: ["street_number"] },
      { longText: "Crédito Constructor", shortText: "Crédito Constructor", types: ["sublocality_level_1", "sublocality", "political"] },
      { longText: "Benito Juárez", shortText: "Benito Juárez", types: ["administrative_area_level_2", "political"] },
      { longText: "Ciudad de México", shortText: "CDMX", types: ["locality", "political"] },
      { longText: "Ciudad de México", shortText: "CDMX", types: ["administrative_area_level_1", "political"] },
      { longText: "03940", shortText: "03940", types: ["postal_code"] },
    ]);
    expect(address).toEqual({
      street: "Avenida Insurgentes Sur 1602, Crédito Constructor",
      postalCode: "03940",
      municipality: "Benito Juárez",
      state: "Ciudad de México",
    });
  });

  it("en la CDMX la alcaldía viene como nivel 3", () => {
    const address = addressFromComponents([
      { longText: "Plaza de la Constitución", shortText: "Pl. de la Constitución", types: ["route"] },
      { longText: "1", shortText: "1", types: ["street_number"] },
      { longText: "Centro", shortText: "Centro", types: ["sublocality_level_1", "sublocality", "political"] },
      { longText: "Ciudad de México", shortText: "CDMX", types: ["locality", "political"] },
      { longText: "Cuauhtémoc", shortText: "Cuauhtémoc", types: ["administrative_area_level_3", "political"] },
      { longText: "Ciudad de México", shortText: "CDMX", types: ["administrative_area_level_1", "political"] },
      { longText: "06000", shortText: "06000", types: ["postal_code"] },
    ]);
    expect(address.municipality).toBe("Cuauhtémoc");
    expect(address.street).toBe("Plaza de la Constitución 1, Centro");
  });

  it("sin nivel 2 usa la localidad; sin calle queda vacía", () => {
    const address = addressFromComponents([
      { longText: "Ecatepec de Morelos", shortText: "Ecatepec", types: ["locality", "political"] },
      { longText: "Estado de México", shortText: "Méx.", types: ["administrative_area_level_1", "political"] },
    ]);
    expect(address).toEqual({ street: "", postalCode: "", municipality: "Ecatepec de Morelos", state: "Estado de México" });
  });
});

describe("Mis pedidos con guía del cliente", () => {
  it("lee zona, fletera y si puede subir la guía", () => {
    const order = parseOrderDetail({
      folio: "VAL-2026-0004",
      fulfillment: "CUSTOMER_LABEL",
      delivery_zone: "NATIONAL",
      carrier_name: null,
      can_upload_label: true,
    });
    expect(order?.deliveryZone).toBe("NATIONAL");
    expect(order?.carrierName).toBe("");
    expect(order?.canUploadLabel).toBe(true);
  });
});

describe("correo de la cuenta en el checkout", () => {
  it("enmascara igual que la base", () => {
    expect(maskEmail("Gerardo@Example.com")).toBe("ge•••@example.com");
    expect(maskEmail("a@b.c")).toBe("a•••@b.c");
    expect(maskEmail("sin-arroba")).toBe("");
  });

  it("lee el correo de la cuenta de la cotización", () => {
    const view = parseCheckout({ state: "OPEN", quote: { account_email: "ge•••@hotmail.com", items: [] } });
    if (!("quote" in view)) throw new Error("sin cotización");
    expect(view.quote.accountEmail).toBe("ge•••@hotmail.com");
  });
});
