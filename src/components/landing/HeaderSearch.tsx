"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FlaskConical, Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";

import { SkuImage } from "@/components/catalog/SkuImage";
import { trackSelectItem } from "@/lib/analytics";
import { catalogHref, money } from "@/lib/catalog";
import { searchEntries, type SearchEntry } from "@/lib/search-index";
import { cn } from "@/lib/utils";

type IndexState = { status: "idle" | "loading" | "error" } | { status: "ok"; entries: SearchEntry[] };

// El índice se pide una vez por visita y lo comparten todas las instancias del buscador.
let indexRequest: Promise<SearchEntry[]> | null = null;
function loadIndex() {
  indexRequest ??= fetch("/api/buscar")
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
    .then((data: { entries: SearchEntry[] }) => data.entries)
    .catch((error) => {
      indexRequest = null;
      throw error;
    });
  return indexRequest;
}

function Thumb({ entry }: { entry: SearchEntry }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white">
      {entry.imagen && !broken ? (
        <SkuImage
          key={entry.imagen}
          src={entry.imagen}
          size="chica"
          className="size-full object-contain"
          onBroken={() => setBroken(true)}
        />
      ) : (
        <FlaskConical className="size-5 text-primary/60" strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}

/**
 * Buscador general: sugiere productos de todo el catálogo y «Buscar» abre `/catalogo?q=…` sin
 * categoría ni filtros. Lo usan el encabezado y, con `variant="catalog"`, la página del catálogo
 * (spec 015), donde conserva la vista y el orden y `onClear` quita la búsqueda vigente.
 */
export function HeaderSearch({
  className,
  variant = "header",
  initialQuery = "",
  keep,
  placeholder = "Buscar esencias, colorantes, químicos…",
  onClear,
}: {
  className?: string;
  variant?: "header" | "catalog";
  initialQuery?: string;
  keep?: { view?: string; sort?: string };
  placeholder?: string;
  onClear?: () => void;
}) {
  const catalog = variant === "catalog";
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [index, setIndex] = useState<IndexState>({ status: "idle" });
  const deferred = useDeferredValue(query);

  const term = deferred.trim();
  const results = useMemo(
    () => (index.status === "ok" && term.length >= 2 ? searchEntries(index.entries, term) : []),
    [index, term],
  );
  const showPanel = open && query.trim().length >= 2;

  function ensureIndex() {
    if (index.status === "ok" || index.status === "loading") return;
    setIndex({ status: "loading" });
    loadIndex().then(
      (entries) => setIndex({ status: "ok", entries }),
      () => setIndex({ status: "error" }),
    );
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function go(href: string) {
    close();
    inputRef.current?.blur();
    router.push(href);
  }

  const allHref = catalogHref("", { ...keep, q: query.trim() });
  /** Abre una sugerencia y la mide como `select_item` (spec 017). */
  const pick = (entry: SearchEntry, i: number) => {
    trackSelectItem(catalog ? "buscador_catalogo" : "buscador", entry, i);
    go(entry.href);
  };

  return (
    <form
      ref={rootRef}
      role="search"
      className={cn("relative w-full", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const picked = active >= 0 ? results[active] : undefined;
        if (picked) pick(picked, active);
        else if (query.trim()) go(allHref);
        else if (onClear) {
          close();
          onClear();
        }
      }}
    >
      <div
        className={cn(
          "flex items-center rounded-full bg-white pl-4 pr-1 transition-shadow focus-within:shadow-[0_0_0_4px_color-mix(in_oklch,var(--accent)_30%,transparent)]",
          catalog ? "h-14 border border-input pr-2" : "h-11 border-2 border-accent shadow-sm",
        )}
      >
        <Search className="size-5 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label={catalog ? "Buscar en todo el catálogo" : "Buscar productos"}
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={placeholder}
          value={query}
          onFocus={() => {
            ensureIndex();
            setOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
            setOpen(true);
            ensureIndex();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              close();
            } else if (event.key === "ArrowDown" && results.length) {
              event.preventDefault();
              setOpen(true);
              setActive((i) => (i + 1) % results.length);
            } else if (event.key === "ArrowUp" && results.length) {
              event.preventDefault();
              setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
            }
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            aria-label="Borrar búsqueda"
            onClick={() => {
              setQuery("");
              setActive(-1);
              inputRef.current?.focus();
              if (initialQuery && onClear) onClear();
            }}
            className="mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-primary hover:bg-mist"
          >
            <X className="size-4" strokeWidth={2} />
          </button>
        )}
        <button
          type="submit"
          className="hidden h-9 shrink-0 rounded-full bg-accent px-5 font-display text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-hover sm:inline-flex sm:items-center"
        >
          Buscar
        </button>
      </div>

      {showPanel && (
        <div
          className={cn(
            "absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl",
            !catalog && "lg:-inset-x-24",
          )}
        >
          <div className="max-h-[min(70vh,480px)] overflow-y-auto p-2">
            {index.status !== "ok" && index.status !== "error" && (
              <p role="status" className="px-3 py-3 text-sm text-muted-foreground">
                Buscando…
              </p>
            )}
            {index.status === "error" && (
              <p role="status" className="px-3 py-3 text-sm text-muted-foreground">
                No pudimos cargar el catálogo. Presiona Buscar para verlo completo.
              </p>
            )}
            {index.status === "ok" && results.length === 0 && (
              <p role="status" className="px-3 py-3 text-sm text-muted-foreground">
                Sin coincidencias para “{query.trim()}”. Prueba con otro nombre o una clave.
              </p>
            )}
            {results.length > 0 && (
              <>
                <p className="px-3 pb-1 pt-2 font-display text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Productos
                </p>
                <ul id={listId} role="listbox" aria-label="Productos encontrados">
                  {results.map((entry, i) => (
                    <li key={entry.href} id={`${listId}-${i}`} role="option" aria-selected={active === i}>
                      <Link
                        href={entry.href}
                        tabIndex={-1}
                        onClick={(event) => {
                          event.preventDefault();
                          pick(entry, i);
                        }}
                        onMouseEnter={() => setActive(i)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 transition-colors",
                          active === i ? "bg-mist" : "hover:bg-mist",
                        )}
                      >
                        <Thumb entry={entry} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-sm font-semibold text-primary">
                            {entry.nombre}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {entry.categoria} · {entry.presentacion}
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block font-display text-sm font-semibold text-accent-ink">
                            {money(entry.precio)}
                          </span>
                          <span className="block text-[10px] text-muted-foreground">antes de IVA</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <Link
            href={allHref}
            onClick={(event) => {
              event.preventDefault();
              go(allHref);
            }}
            className="block border-t border-border px-5 py-3 font-display text-sm font-semibold text-primary hover:bg-mist"
          >
            Ver todos los resultados para “{query.trim()}”
          </Link>
        </div>
      )}
    </form>
  );
}
