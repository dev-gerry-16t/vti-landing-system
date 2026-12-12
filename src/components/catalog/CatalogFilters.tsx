"use client";

import { ChevronDown, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Slider } from "@/components/ui/slider";
import { catalogCategories, catalogLines } from "@/data/catalog";
import { catalogHref, money, type CatalogSearch, type Product } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function CatalogFilters({
  search,
  category,
  products,
  onChange,
  maxPrice,
  onClose,
}: {
  search: CatalogSearch;
  category: string;
  products: Product[];
  onChange: (patch: Partial<CatalogSearch>) => void;
  maxPrice: number;
  onClose?: () => void;
}) {
  const bounds = [
    Math.max(0, Number(search.min) || 0),
    Math.min(maxPrice, Number(search.max) || maxPrice),
  ];
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold text-primary">Filtrar por</h2>
        <Link
          href={catalogHref()}
          onClick={onClose}
          aria-label="Limpiar filtros"
          className="flex min-h-11 items-center gap-1 text-xs text-muted-foreground hover:text-primary"
        >
          <RotateCcw className="size-3" />
          Limpiar
        </Link>
      </div>
      <nav aria-label="Categorías del catálogo" className="space-y-3">
        <p className="font-display text-xs font-semibold uppercase tracking-widest text-primary">Categorías</p>
        <Link
          href={catalogHref(undefined, { ...search, line: "", limit: 24 })}
          onClick={onClose}
          className={cn(
            "flex min-h-11 items-center justify-between rounded-xl px-3 text-xs",
            !category && !search.line
              ? "bg-soft-orange font-semibold text-primary"
              : "text-muted-foreground hover:bg-mist",
          )}
        >
          Todas las presentaciones<span>{products.length}</span>
        </Link>
        {catalogLines.map((line) => (
          <details
            key={line.name}
            open={
              !search.line ||
              search.line === line.name ||
              catalogCategories.find((c) => c.slug === category)?.line === line.name
            }
            className="group"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-display text-xs font-semibold text-primary">
              <span>{line.name}</span>
              <ChevronDown className="size-3 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="space-y-1 border-l border-border pl-2">
              {catalogCategories
                .filter((c) => c.line === line.name)
                .map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={catalogHref(c.slug, { ...search, line: "", limit: 24 })}
                      onClick={onClose}
                      aria-current={category === c.slug ? "page" : undefined}
                      className={cn(
                        "flex min-h-10 items-center justify-between gap-2 rounded-lg px-2 py-2 text-[11px]",
                        category === c.slug
                          ? "bg-soft-orange font-semibold text-primary"
                          : "text-muted-foreground hover:bg-mist",
                      )}
                    >
                      <span>{products.find((p) => p.categoria_slug === c.slug)?.categoria ?? c.name}</span>
                      <span className="shrink-0 text-[10px]">
                        {products.filter((p) => p.categoria_slug === c.slug).length}
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </details>
        ))}
      </nav>
      <fieldset className="border-t border-border pt-5">
        <legend className="pt-5 font-display text-xs font-semibold text-primary">Tipo de venta</legend>
        <div className="mt-3 space-y-2">
          {[
            { value: "retail", label: "Menudeo" },
            { value: "wholesale", label: "Mayoreo" },
          ].map((item) => (
            <label key={item.value} className="flex min-h-9 cursor-pointer items-center gap-3 text-xs text-foreground">
              <input
                type="checkbox"
                checked={search.sale === item.value}
                onChange={() => onChange({ sale: search.sale === item.value ? "" : item.value })}
                className="size-4 accent-primary"
              />
              {item.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="border-t border-border pt-5">
        <legend className="pt-5 font-display text-xs font-semibold text-primary">Unidad</legend>
        <div className="mt-3 flex gap-2">
          {[
            { value: "Lt", label: "Litro" },
            { value: "Kg", label: "Kilo" },
          ].map((item) => (
            <button
              key={item.value}
              aria-pressed={search.unit === item.value}
              onClick={() => onChange({ unit: search.unit === item.value ? "" : item.value })}
              className={cn(
                "min-h-11 flex-1 rounded-full border px-4 text-xs",
                search.unit === item.value ? "border-primary bg-mist text-primary" : "border-input text-muted-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="border-t border-border pt-5">
        <h3 className="text-xs font-semibold text-primary">Precio por presentación</h3>
        <p className="mt-1 text-[10px] text-muted-foreground">En MXN, no por litro o kilo</p>
        <Slider
          className="my-5"
          min={0}
          max={maxPrice}
          step={1}
          value={
            bounds[0] !== undefined && bounds[1] !== undefined && bounds[0] <= bounds[1]
              ? bounds
              : [0, maxPrice]
          }
          onValueChange={(values) =>
            onChange({ min: String(values[0] ?? 0), max: String(values[1] ?? maxPrice) })
          }
          thumbLabels={["Precio mínimo", "Precio máximo"]}
          aria-label="Rango de precio"
        />
        <div className="grid grid-cols-2 gap-2">
          <label className="text-[10px] text-muted-foreground">
            Desde
            <input
              aria-label="Precio desde"
              type="number"
              min={0}
              placeholder="0"
              value={search.min}
              onChange={(e) => onChange({ min: e.target.value })}
              className="mt-1 min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-2 text-xs text-foreground outline-ring"
            />
          </label>
          <label className="text-[10px] text-muted-foreground">
            Hasta
            <input
              aria-label="Precio hasta"
              type="number"
              min={0}
              placeholder={String(maxPrice)}
              value={search.max}
              onChange={(e) => onChange({ max: e.target.value })}
              className="mt-1 min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-2 text-xs text-foreground outline-ring"
            />
          </label>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">Hasta {money(maxPrice)} MXN</p>
      </div>
    </div>
  );
}
