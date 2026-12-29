/**
 * Google Maps en el navegador (spec 025): autocompletado de Places (New) y mapa con pin.
 * Usa la llave pública NEXT_PUBLIC_GOOGLE_MAPS_KEY, restringida en Google Cloud a los dominios de la landing.
 * Sin llave, o si Google rechaza la llave, el checkout sigue con el formulario normal.
 */

export type LatLngLiteral = { lat: number; lng: number };

export type AddressComponent = { longText: string | null; shortText: string | null; types: string[] };

export type Place = {
  fetchFields(options: { fields: string[] }): Promise<unknown>;
  addressComponents?: AddressComponent[] | null;
  location?: { lat(): number; lng(): number } | null;
};

export type PlacePrediction = {
  placeId: string;
  text: { toString(): string };
  mainText?: { toString(): string } | null;
  secondaryText?: { toString(): string } | null;
  toPlace(): Place;
};

type PlacesLibrary = {
  AutocompleteSessionToken: new () => object;
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions(request: {
      input: string;
      sessionToken?: object;
      includedRegionCodes?: string[];
      language?: string;
      region?: string;
    }): Promise<{ suggestions: { placePrediction: PlacePrediction | null }[] }>;
  };
};

export type GoogleMap = {
  setCenter(position: LatLngLiteral): void;
  setZoom(zoom: number): void;
  addListener(event: string, handler: (event: { latLng?: { lat(): number; lng(): number } | null }) => void): { remove(): void };
};

export type GoogleMarker = {
  setPosition(position: LatLngLiteral): void;
  getPosition(): { lat(): number; lng(): number } | null | undefined;
  addListener(event: string, handler: () => void): { remove(): void };
  setMap(map: GoogleMap | null): void;
};

type MapsLibrary = { Map: new (element: HTMLElement, options: Record<string, unknown>) => GoogleMap };
type MarkerLibrary = { Marker: new (options: Record<string, unknown>) => GoogleMarker };

type MapsNamespace = { importLibrary(name: string): Promise<unknown> };

declare global {
  interface Window {
    __vtiMapsReady?: () => void;
    gm_authFailure?: () => void;
  }
}

export const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? "";

// `window.google` también lo declara el botón de Google (accounts); aquí solo se lee `maps`.
const mapsNamespace = () => (window as unknown as { google?: { maps?: MapsNamespace } }).google?.maps;

let loading: Promise<MapsNamespace> | null = null;
let authFailed = false;
const authListeners = new Set<() => void>();

/** Avisa si Google rechaza la llave (dominio no permitido, API apagada…). */
export function onMapsAuthFailure(listener: () => void): () => void {
  if (authFailed) listener();
  authListeners.add(listener);
  return () => {
    authListeners.delete(listener);
  };
}

function loadMaps(): Promise<MapsNamespace> {
  if (!mapsKey || typeof window === "undefined") return Promise.reject(new Error("Sin llave de Google Maps"));
  if (authFailed) return Promise.reject(new Error("Google rechazó la llave"));
  const ready = mapsNamespace();
  if (ready?.importLibrary) return Promise.resolve(ready);
  if (!loading) {
    loading = new Promise<MapsNamespace>((resolve, reject) => {
      window.gm_authFailure = () => {
        authFailed = true;
        authListeners.forEach((listener) => listener());
      };
      window.__vtiMapsReady = () => {
        const maps = mapsNamespace();
        if (maps?.importLibrary) resolve(maps);
        else reject(new Error("Google Maps no cargó"));
      };
      const script = document.createElement("script");
      const params = new URLSearchParams({
        key: mapsKey,
        v: "weekly",
        loading: "async",
        language: "es",
        region: "MX",
        callback: "__vtiMapsReady",
      });
      script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
      script.async = true;
      script.onerror = () => {
        loading = null;
        script.remove();
        reject(new Error("Google Maps no cargó"));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

export async function loadPlaces(): Promise<PlacesLibrary> {
  const maps = await loadMaps();
  return (await maps.importLibrary("places")) as PlacesLibrary;
}

export async function loadMapAndMarker(): Promise<MapsLibrary & MarkerLibrary> {
  const maps = await loadMaps();
  const [core, marker] = await Promise.all([maps.importLibrary("maps"), maps.importLibrary("marker")]);
  return { ...(core as MapsLibrary), ...(marker as MarkerLibrary) };
}

export type PlaceAddress = { street: string; postalCode: string; municipality: string; state: string };

/**
 * Convierte los componentes de Google en los campos del formulario.
 * Calle y número + colonia; municipio o alcaldía (nivel 2; en la CDMX la alcaldía viene como nivel 3; si no, la
 * localidad); estado.
 */
export function addressFromComponents(components: AddressComponent[]): PlaceAddress {
  const find = (...types: string[]) => {
    for (const type of types) {
      const c = components.find((item) => item.types.includes(type));
      if (c?.longText) return c.longText;
    }
    return "";
  };
  const route = find("route");
  const number = find("street_number");
  const colonia = find("sublocality_level_1", "neighborhood", "sublocality");
  const street = [[route, number].filter(Boolean).join(" "), colonia].filter(Boolean).join(", ");
  return {
    street,
    postalCode: find("postal_code"),
    municipality: find("administrative_area_level_2", "administrative_area_level_3", "locality"),
    state: find("administrative_area_level_1"),
  };
}
