"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  ChevronRight,
  Grid2X2,
  List,
  SlidersHorizontal,
  Truck,
  X,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Cta } from "@/components/landing/primitives";
import { Isotipo } from "@/components/brand/Isotipo";
import { quoteUrl } from "@/config/site";
import { catalogCategories, catalogCopy, catalogLines, catalogSorts } from "@/data/catalog";
import {
  catalogHref,
  eligibleVariants,
  findPublishedSku,
  getProducts,
  money,
  presentation,
  quantityValue,
  safeLimit,
  searchElsewhere,
  siblingVariants,
  skuDocumentTitle,
  skuHref,
  type CatalogSearch,
  type Product,
  type Variant,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { AddToCartButton } from "./AddToCartButton";
import { CatalogFilters } from "./CatalogFilters";
import { LIST_VIEW_LIMIT, productListItem, trackSelectItem } from "@/lib/analytics";
import { useListView } from "@/lib/use-list-view";

import { ProductCard } from "./ProductCard";
import { ProductDetail } from "./ProductDetail";
import { HeaderSearch } from "@/components/landing/HeaderSearch";

import { ProductVisual } from "./ProductVisual";

type Props = {
  products: Product[];
  search: CatalogSearch;
  category: string;
  onChange: (patch: Partial<CatalogSearch>, clearCategory?: boolean) => void;
};

function ProductRow({
  product,
  variants,
  search,
  index,
}: {
  product: Product;
  variants: Variant[];
  search: CatalogSearch;
  index: number;
}) {
  const [quantity, setQuantity] = useState(1);
  const variant = variants[0];
  if (!variant) return null;
  const href = skuHref(product, variant, search);
  return (
    <article
      aria-label={product.nombre}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-4 sm:grid-cols-[minmax(0,1fr)_100px_95px_110px]"
    >
      <div className="col-span-2 flex min-w-0 items-center gap-3 sm:col-span-1">
        <ProductVisual product={product} small />
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-primary">
            <Link
              href={href}
              scroll={false}
              onClick={() => trackSelectItem("catalogo", productListItem(product, variant), index)}
              className="text-left hover:underline"
            >
              {product.nombre}
            </Link>
          </h2>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {product.clave ? `Clave ${product.clave} · ` : ""}
            {presentation(variant)}
          </p>
          <p className="mt-1 text-xs font-semibold text-accent-ink sm:hidden">{money(variant.precio)} MXN</p>
        </div>
      </div>
      <div className="hidden sm:block">
        <p className="font-display text-sm font-semibold text-accent-ink">{money(variant.precio)}</p>
        <p className="mt-1 text-[9px] text-muted-foreground">
          MXN{variant.precio_antes_de_iva ? " · antes de IVA" : ""}
        </p>
      </div>
      <input
        type="number"
        min={1}
        step={1}
        value={quantity}
        aria-label={`Cantidad de ${product.nombre}`}
        onChange={(e) => setQuantity(quantityValue(Number(e.target.value)))}
        className="ml-[60px] min-h-11 w-16 rounded-full border border-input bg-background text-center text-sm outline-ring sm:ml-0"
      />
      <AddToCartButton
        product={product}
        variant={variant}
        quantity={quantity}
        label="Agregar"
        className="px-4 text-xs"
      />
    </article>
  );
}

export function CatalogPage({
  products,
  search,
  category,
  onChange,
  openedSku = "",
}: Props & { openedSku?: string }) {
  const categoryMatch = catalogCategories.find((c) => c.slug === category);
  const liveCategory = products.find((p) => p.categoria_slug === category);
  const categoryInfo = category
    ? {
        name: liveCategory?.categoria ?? categoryMatch?.name ?? category,
        description: categoryMatch?.description ?? catalogCopy.description,
        count: products.filter((p) => p.categoria_slug === category).length,
      }
    : undefined;
  const lineCount = (name: string) => products.filter((p) => p.linea === name).length;
  const wholesaleCount = products.filter((p) => p.variantes.some((v) => v.mayoreo)).length;
  const wholesaleActive = search.sale === "wholesale";
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftQuery, setDraftQuery] = useState(search.q);
  const draftQueryRef = useRef(search.q);
  const committedQueryRef = useRef(search.q);
  const searchTimerRef = useRef<number | null>(null);
  const pendingWritesRef = useRef<string[]>([]);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  draftQueryRef.current = draftQuery;

  useEffect(() => {
    const pending = pendingWritesRef.current;
    const writtenAt = pending.indexOf(search.q);
    if (writtenAt >= 0) {
      pendingWritesRef.current = pending.slice(writtenAt + 1);
      committedQueryRef.current = search.q;
      return;
    }
    if (search.q === committedQueryRef.current) return;
    committedQueryRef.current = search.q;
    draftQueryRef.current = search.q;
    setDraftQuery(search.q);
  }, [search.q]);

  useEffect(
    () => () => {
      if (searchTimerRef.current !== null) window.clearTimeout(searchTimerRef.current);
    },
    [],
  );

  const commitQuery = (value: string) => {
    committedQueryRef.current = value;
    pendingWritesRef.current.push(value);
    onChangeRef.current({ q: value });
  };

  const changeFilters = (patch: Partial<CatalogSearch>, clearCategory?: boolean) => {
    if (patch.q !== undefined) {
      if (searchTimerRef.current !== null) window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
      draftQueryRef.current = patch.q;
      setDraftQuery(patch.q);
      commitQuery(patch.q);
      return;
    }
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
      committedQueryRef.current = draftQueryRef.current;
      onChange({ ...patch, q: draftQueryRef.current }, clearCategory);
      return;
    }
    onChange(patch, clearCategory);
  };
  /** Tarjeta «Mayoreo» (spec 009): borra los demás filtros y muestra solo el mayoreo. */
  const toggleWholesale = () => {
    if (wholesaleActive) {
      changeFilters({ sale: "" });
      return;
    }
    if (searchTimerRef.current !== null) window.clearTimeout(searchTimerRef.current);
    searchTimerRef.current = null;
    draftQueryRef.current = "";
    setDraftQuery("");
    onChange({ q: "", line: "", unit: "", min: "", max: "", sale: "wholesale", limit: 24 }, true);
  };
  const [activeSku, setActiveSku] = useState(openedSku);
  const [seenSku, setSeenSku] = useState(openedSku);
  if (seenSku !== openedSku) {
    setSeenSku(openedSku);
    setActiveSku(openedSku);
  }
  const currentSku = activeSku || openedSku;
  const selected = currentSku ? findPublishedSku(products, currentSku) : undefined;
  const selectedVariant = selected?.variantes.find(
    (variant) => variant.sku.toLowerCase() === currentSku.toLowerCase(),
  );
  const closeCategory = selected?.categoria_slug || category;
  const closeHref = catalogHref(closeCategory || undefined, search);
  // Con una ficha abierta, el título principal de la página es el producto.
  const HeroTitle = selected ? "p" : "h1";
  const shownSku = selected ? openedSku : "";
  // Abrir un SKU cambia de ruta y vuelve a montar la página, con el scroll donde estaba la tarjeta.
  // Si la ficha quedó fuera de la vista, se sube a ella; al cargar la página desde arriba no se mueve.
  useEffect(() => {
    if (!shownSku) return;
    const panel = document.getElementById("producto");
    if (!panel) return;
    const top = panel.getBoundingClientRect().top;
    if (top >= 0 && top < window.innerHeight / 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [shownSku]);
  const results = getProducts(products, search, category);
  const limit = safeLimit(search.limit, results.length);
  // Spec 017: `view_item_list` con lo que se ve al cambiar de categoría, búsqueda o filtros.
  const listRef = useRef<HTMLDivElement>(null);
  useListView(
    listRef,
    "catalogo",
    results.slice(0, LIST_VIEW_LIMIT).flatMap((p) => {
      const v = eligibleVariants(p, search)[0] ?? p.variantes[0];
      return v ? [productListItem(p, v)] : [];
    }),
  );
  // Spec 011: si un filtro esconde lo que se busca, se dice dónde sí está.
  const otherFilters = [search.line, search.sale, search.unit, search.min, search.max].filter(Boolean).length;
  const filtered = Boolean(category) || otherFilters > 0;
  const scope =
    category && otherFilters === 0
      ? `en ${categoryInfo?.name}`
      : !category && otherFilters === 1 && search.line
        ? `en ${search.line}`
        : !category && otherFilters === 1 && search.sale === "wholesale"
          ? "en Mayoreo"
          : "con los filtros que elegiste";
  const elsewhere =
    results.length === 0 && filtered ? searchElsewhere(products, search.q) : { total: 0, categories: [] };
  const keepView = { q: search.q, view: search.view, sort: search.sort };
  const prices = products.flatMap((p) => p.variantes.map((v) => v.precio));
  const maxPrice = Math.ceil(prices.length ? Math.max(...prices) : 0);
  const active = [
    { field: "q", value: draftQuery, label: `Búsqueda: ${draftQuery}` },
    { field: "line", value: search.line, label: search.line },
    {
      field: "sale",
      value: search.sale,
      label: search.sale === "wholesale" ? "Mayoreo" : "Menudeo",
    },
    { field: "unit", value: search.unit, label: search.unit === "Lt" ? "Litro" : "Kilo" },
    { field: "min", value: search.min, label: `Desde ${search.min} MXN` },
    { field: "max", value: search.max, label: `Hasta ${search.max} MXN` },
  ] as const;

  return (
    <main className="pb-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <nav
          aria-label="Ruta de navegación"
          className="flex flex-wrap items-center gap-2 py-6 text-[11px] text-muted-foreground"
        >
          <Link href="/" className="hover:text-primary">
            Inicio
          </Link>
          <ChevronRight className="size-3" />
          <Link href={catalogHref()} className="hover:text-primary">
            Catálogo
          </Link>
          {categoryInfo && (
            <>
              <ChevronRight className="size-3" />
              {selected ? (
                <Link href={closeHref} scroll={false} className="hover:text-primary">
                  {categoryInfo.name}
                </Link>
              ) : (
                <span className="text-primary">{categoryInfo.name}</span>
              )}
            </>
          )}
          {selected && (
            <>
              <ChevronRight className="size-3" />
              <span className="text-primary">{selected.nombre}</span>
            </>
          )}
        </nav>
        <section className="relative overflow-hidden rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 sm:py-10">
          <Isotipo className="pointer-events-none absolute -right-16 -top-16 size-80 text-accent opacity-[0.16] sm:right-5 sm:-top-10" />
          <div className="relative max-w-3xl">
            <p className="font-display text-[10px] font-semibold uppercase tracking-[0.25em] text-primary-foreground/80">
              Catálogo VALMARTI · Menudeo y mayoreo
            </p>
            <HeroTitle className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-[44px]">
              {categoryInfo?.name ?? catalogCopy.title}
            </HeroTitle>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-primary-foreground/85">
              {categoryInfo?.description ?? catalogCopy.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 font-display text-[11px] text-primary-foreground/90">
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-accent" />
                {categoryInfo?.count ?? products.length} presentaciones
              </span>
              <span className="flex items-center gap-2">
                <Truck className="size-4 text-accent" />
                Envíos a todo México
              </span>
            </div>
          </div>
        </section>

        <div className="-mx-5 flex gap-3 overflow-x-auto px-5 py-6 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 sm:py-8 lg:grid-cols-4">
          {catalogLines.map((line) => (
            <button
              key={line.name}
              aria-pressed={search.line === line.name}
              onClick={() => changeFilters({ line: search.line === line.name ? "" : line.name, sale: "" }, true)}
              className={cn(
                "flex min-w-44 shrink-0 items-center gap-3 rounded-2xl border px-4 py-4 text-left transition-colors sm:min-w-0",
                search.line === line.name
                  ? "border-primary bg-soft-orange"
                  : "border-border bg-background hover:border-primary/30",
              )}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mist text-primary">
                <line.icon className="size-5" strokeWidth={1.5} />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-xs font-semibold text-primary sm:text-sm">{line.name}</span>
                <span className="mt-1 block text-[10px] text-muted-foreground">{lineCount(line.name)} presentaciones</span>
              </span>
            </button>
          ))}
          <button
            aria-pressed={wholesaleActive}
            onClick={toggleWholesale}
            className={cn(
              "flex min-w-44 shrink-0 items-center gap-3 rounded-2xl border px-4 py-4 text-left transition-colors sm:min-w-0",
              wholesaleActive ? "border-primary bg-soft-orange" : "border-border bg-background hover:border-primary/30",
            )}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mist text-primary">
              <Boxes className="size-5" strokeWidth={1.5} />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-xs font-semibold text-primary sm:text-sm">Mayoreo</span>
              <span className="mt-1 block text-[10px] text-muted-foreground">{wholesaleCount} presentaciones</span>
            </span>
          </button>
        </div>
        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <CatalogFilters
                search={search}
                category={category}
                products={products}
                onChange={changeFilters}
                maxPrice={maxPrice}
              />
            </div>
          </aside>
          <section aria-label="Productos del catálogo" className="min-w-0">
            <div id="buscador">
              <HeaderSearch
                key={search.q}
                variant="catalog"
                initialQuery={search.q}
                keep={{ view: search.view, sort: search.sort }}
                placeholder={catalogCopy.search}
                onClear={() => changeFilters({ q: "" })}
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <p role="status" className="font-display text-xs text-muted-foreground">
                <strong className="font-semibold text-primary">{results.length}</strong> presentaciones
                {filtered ? ` ${scope}` : ""}
              </p>
              <div className="flex items-center gap-2">
                <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                  <SheetTrigger
                    aria-label="Filtrar productos"
                    className="flex min-h-11 items-center gap-2 rounded-full border border-input px-3 text-xs text-primary lg:hidden"
                  >
                    <SlidersHorizontal className="size-4" />
                    Filtrar
                  </SheetTrigger>
                  <SheetContent side="left" className="z-[60] w-[min(340px,90vw)] overflow-y-auto p-6">
                    <SheetTitle className="mb-5 text-primary">Filtrar catálogo</SheetTitle>
                    <CatalogFilters
                      search={search}
                      category={category}
                      products={products}
                      onChange={changeFilters}
                      maxPrice={maxPrice}
                      onClose={() => setFiltersOpen(false)}
                    />
                    <button
                      onClick={() => setFiltersOpen(false)}
                      className="mt-8 min-h-12 w-full rounded-full bg-accent px-4 font-display text-sm font-semibold text-accent-foreground"
                    >
                      Ver {results.length} presentaciones
                    </button>
                  </SheetContent>
                </Sheet>
                <label className="sr-only" htmlFor="catalog-sort">
                  Ordenar productos
                </label>
                <select
                  id="catalog-sort"
                  value={catalogSorts.some((s) => s.value === search.sort) ? search.sort : "featured"}
                  onChange={(e) => changeFilters({ sort: e.target.value })}
                  className="min-h-11 max-w-44 rounded-full border border-input bg-background px-3 text-[11px] text-primary sm:max-w-none"
                >
                  {catalogSorts.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <div aria-label="Vista del catálogo" className="flex rounded-full border border-input p-1">
                  {[
                    { value: "grid", label: "Vista de tarjetas", icon: Grid2X2 },
                    { value: "list", label: "Vista de lista", icon: List },
                  ].map((item) => (
                    <button
                      key={item.value}
                      aria-label={item.label}
                      aria-pressed={(search.view === "list" ? "list" : "grid") === item.value}
                      onClick={() => changeFilters({ view: item.value })}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full",
                        (search.view === "list" ? "list" : "grid") === item.value
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      <item.icon className="size-4" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {active.some((item) => item.value) || category || selected ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {category && (
                  <Link
                    href={catalogHref(undefined, { ...search, limit: 24 })}
                    className="flex min-h-9 items-center gap-2 rounded-full bg-mist px-3 text-[11px] text-primary"
                  >
                    {categoryInfo?.name}
                    <X className="size-3" />
                  </Link>
                )}
                {selected && (
                  <Link
                    href={closeHref}
                    scroll={false}
                    aria-label={`Cerrar ficha de ${selected.nombre}`}
                    className="flex min-h-9 items-center gap-2 rounded-full bg-primary px-3 text-[11px] text-primary-foreground"
                  >
                    {selected.nombre}
                    <X className="size-3" />
                  </Link>
                )}
                {active
                  .filter((item) => item.value)
                  .map((item) => (
                    <button
                      key={item.field}
                      aria-label={`Quitar filtro ${item.label}`}
                      onClick={() => changeFilters({ [item.field]: "" })}
                      className="flex min-h-9 items-center gap-2 rounded-full bg-mist px-3 text-[11px] text-primary"
                    >
                      {item.label}
                      <X className="size-3" />
                    </button>
                  ))}
              </div>
            ) : null}
            {selected && selectedVariant && (
              <div className="mt-6">
                <ProductDetail
                  key={selected.product_code || selected.id}
                  product={selected}
                  variants={siblingVariants(products, selected)}
                  selectedSku={selectedVariant.sku}
                  onSelect={(variant) => {
                    setActiveSku(variant.sku);
                    document.title = skuDocumentTitle(selected, variant);
                    window.history.replaceState(window.history.state, "", skuHref(selected, variant, search));
                  }}
                />
              </div>
            )}
            <div id="lista" ref={listRef} className="scroll-mt-28" />
            {results.length === 0 && elsewhere.total > 0 ? (
              <div className="py-16 text-center">
                <Isotipo className="mx-auto size-20 text-accent" />
                <h2 className="mt-6 text-2xl font-semibold text-primary">
                  «{search.q.trim()}» no está {scope}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
                  Sí lo tenemos: encontramos {elsewhere.total}{" "}
                  {elsewhere.total === 1 ? "presentación" : "presentaciones"} en otras partes del catálogo.
                </p>
                <ul className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-2">
                  {elsewhere.categories.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={catalogHref(item.slug, keepView)}
                        className="flex min-h-11 items-center gap-2 rounded-full border border-input px-4 text-xs text-primary hover:border-primary/40"
                      >
                        {item.name}
                        <span className="font-semibold">{item.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex justify-center">
                  <Link
                    href={catalogHref(undefined, keepView)}
                    className="flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 font-display text-xs font-semibold text-accent-foreground"
                  >
                    Ver {elsewhere.total === 1 ? "el resultado" : `los ${elsewhere.total} resultados`}
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            ) : results.length === 0 ? (
              <div className="py-20 text-center">
                <Isotipo className="mx-auto size-20 text-accent" />
                <h2 className="mt-6 text-2xl font-semibold text-primary">{catalogCopy.empty}</h2>
                <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">{catalogCopy.emptyDescription}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    href={catalogHref()}
                    className="flex min-h-12 items-center rounded-full border border-input px-5 text-xs font-semibold text-primary"
                  >
                    Limpiar filtros
                  </Link>
                  <Cta href={quoteUrl(search.q || undefined)} className="text-xs">
                    Preguntar por WhatsApp
                  </Cta>
                </div>
              </div>
            ) : search.view === "list" ? (
              <div className="mt-4">
                {results.slice(0, limit).map((p, i) => (
                  <ProductRow
                    index={i}
                    key={p.id}
                    product={p}
                    variants={eligibleVariants(p, search)}
                    search={search}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 xl:gap-4">
                {results.slice(0, limit).map((p, i) => (
                  <ProductCard
                    key={p.id}
                    list="catalogo"
                    index={i}
                    product={p}
                    variants={eligibleVariants(p, search)}
                    search={search}
                    active={selected?.id === p.id}
                  />
                ))}
              </div>
            )}
            {results.length > 0 && (
              <div className="mt-10 text-center">
                <p className="text-xs text-muted-foreground">
                  Mostrando {limit} de {results.length} presentaciones
                </p>
                {limit < results.length && (
                  <button
                    onClick={() => changeFilters({ limit: limit + 24 })}
                    className="mt-4 inline-flex min-h-12 items-center gap-3 rounded-full border border-primary px-7 font-display text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    Cargar más productos
                    <ArrowRight className="size-4" />
                  </button>
                )}
              </div>
            )}
            <p className="mt-10 border-t border-border pt-5 text-[11px] leading-relaxed text-muted-foreground">
              {catalogCopy.priceNote}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
