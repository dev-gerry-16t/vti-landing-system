"use client";

import { Loader2, MapPin, Search } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { fieldClass } from "@/components/checkout/shared";
import {
  addressFromComponents,
  loadMapAndMarker,
  loadPlaces,
  mapsKey,
  onMapsAuthFailure,
  type GoogleMap,
  type GoogleMarker,
  type LatLngLiteral,
  type PlaceAddress,
  type PlacePrediction,
} from "@/lib/google-maps";
import { cn } from "@/lib/utils";

type Suggestion = { id: string; main: string; secondary: string; prediction: PlacePrediction };

/**
 * Busca la dirección con Google y la muestra en un mapa con pin (spec 025).
 * Si Google no está disponible no muestra nada: el formulario de abajo sigue sirviendo.
 */
export function AddressFinder({
  position,
  onPlace,
  onPin,
}: {
  position: LatLngLiteral | null;
  onPlace: (address: PlaceAddress, position: LatLngLiteral | null) => void;
  onPin: (position: LatLngLiteral) => void;
}) {
  const [off, setOff] = useState(!mapsKey);
  const unavailable = useCallback(() => setOff(true), []);

  useEffect(() => onMapsAuthFailure(unavailable), [unavailable]);

  if (off) return null;
  return (
    <div className="space-y-3 sm:col-span-2">
      <PlaceSearch onPlace={onPlace} onUnavailable={unavailable} />
      {position && <PinMap position={position} onPin={onPin} onUnavailable={unavailable} />}
    </div>
  );
}

function PlaceSearch({
  onPlace,
  onUnavailable,
}: {
  onPlace: (address: PlaceAddress, position: LatLngLiteral | null) => void;
  onUnavailable: () => void;
}) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const token = useRef<object | null>(null);
  const picked = useRef("");

  useEffect(() => {
    const input = query.trim();
    if (input.length < 3 || input === picked.current) return;
    let current = true;
    const timer = window.setTimeout(async () => {
      try {
        const places = await loadPlaces();
        token.current ??= new places.AutocompleteSessionToken();
        const { suggestions: found } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input,
          sessionToken: token.current,
          includedRegionCodes: ["mx"],
          language: "es-MX",
          region: "mx",
        });
        if (!current) return;
        setSuggestions(
          found.flatMap((s) =>
            s.placePrediction
              ? [
                  {
                    id: s.placePrediction.placeId,
                    main: (s.placePrediction.mainText ?? s.placePrediction.text).toString(),
                    secondary: s.placePrediction.secondaryText?.toString() ?? "",
                    prediction: s.placePrediction,
                  },
                ]
              : [],
          ),
        );
        setActive(-1);
        setOpen(true);
      } catch {
        if (current) onUnavailable();
      }
    }, 300);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [query, onUnavailable]);

  const choose = async (s: Suggestion) => {
    setOpen(false);
    setBusy(true);
    setNote("");
    const label = [s.main, s.secondary].filter(Boolean).join(", ");
    picked.current = label;
    setQuery(label);
    try {
      const place = s.prediction.toPlace();
      await place.fetchFields({ fields: ["addressComponents", "location"] });
      // La sesión de autocompletado termina al pedir los datos del lugar.
      token.current = null;
      const address = addressFromComponents(place.addressComponents ?? []);
      const location = place.location ? { lat: place.location.lat(), lng: place.location.lng() } : null;
      onPlace(address, location);
      if (!address.postalCode) setNote("Esa dirección no trae código postal: escríbelo abajo.");
      else if (!address.street) setNote("Completa la calle y el número abajo.");
    } catch {
      setNote("No pudimos traer esa dirección. Escríbela abajo.");
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      void choose(suggestions[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const showList = open && query.trim().length >= 3 && suggestions.length > 0;

  return (
    <div>
      <label className="block text-xs font-semibold text-primary" htmlFor={`${listId}-input`}>
        Busca tu dirección
      </label>
      <div className="relative mt-1.5">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          id={`${listId}-input`}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          placeholder="Calle y número, colonia, ciudad"
          className={cn(fieldClass, "pl-9")}
        />
        {busy && <Loader2 className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-hidden="true" />}
        {showList && (
          <ul id={listId} role="listbox" className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-border bg-background py-1 shadow-lg">
            {suggestions.map((s, i) => (
              <li
                key={s.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => void choose(s)}
                className={cn("flex cursor-pointer items-start gap-2 px-3 py-2 text-sm", i === active ? "bg-mist" : "hover:bg-mist/60")}
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>
                  <span className="block text-foreground">{s.main}</span>
                  {s.secondary && <span className="block text-xs text-muted-foreground">{s.secondary}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {note && <p className="mt-1.5 text-xs text-accent-ink">{note}</p>}
    </div>
  );
}

function PinMap({
  position,
  onPin,
  onUnavailable,
}: {
  position: LatLngLiteral;
  onPin: (position: LatLngLiteral) => void;
  onUnavailable: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<GoogleMap | null>(null);
  const marker = useRef<GoogleMarker | null>(null);
  const pinHandler = useRef(onPin);
  const first = useRef(position);

  useEffect(() => {
    pinHandler.current = onPin;
  }, [onPin]);

  useEffect(() => {
    let current = true;
    void (async () => {
      try {
        const lib = await loadMapAndMarker();
        if (!current || !box.current) return;
        map.current = new lib.Map(box.current, {
          center: first.current,
          zoom: 17,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
        });
        marker.current = new lib.Marker({ map: map.current, position: first.current, draggable: true, title: "Tu dirección" });
        marker.current.addListener("dragend", () => {
          const p = marker.current?.getPosition();
          if (p) pinHandler.current({ lat: p.lat(), lng: p.lng() });
        });
      } catch {
        if (current) onUnavailable();
      }
    })();
    return () => {
      current = false;
      marker.current?.setMap(null);
      marker.current = null;
      map.current = null;
    };
  }, [onUnavailable]);

  // Una dirección nueva mueve el mapa; arrastrar el pin no (ya está ahí).
  useEffect(() => {
    const p = marker.current?.getPosition();
    if (p && Math.abs(p.lat() - position.lat) < 1e-7 && Math.abs(p.lng() - position.lng) < 1e-7) return;
    marker.current?.setPosition(position);
    map.current?.setCenter(position);
  }, [position]);

  return (
    <div>
      <div ref={box} className="h-56 w-full overflow-hidden rounded-xl border border-border bg-mist" role="region" aria-label="Mapa de tu dirección" />
      <p className="mt-1.5 text-xs text-muted-foreground">¿El pin no quedó en tu puerta? Arrástralo al lugar correcto.</p>
    </div>
  );
}
