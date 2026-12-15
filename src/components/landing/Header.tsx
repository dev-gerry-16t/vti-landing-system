"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingCart, UserRound } from "lucide-react";
import { useEffect, useState } from "react";

import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { quoteUrl, site } from "@/config/site";
import { navLinks } from "@/data/content";
import { catalogHref } from "@/lib/catalog";
import { useCart } from "@/lib/cart-store";
import { useSession } from "@/lib/session-store";
import { cn } from "@/lib/utils";

import { HeaderSearch } from "./HeaderSearch";
import { Container, Cta, WhatsAppIcon } from "./primitives";

export function AnnouncementBar() {
  return (
    <div className="bg-soft-orange text-primary">
      <Container className="py-2 text-center text-xs sm:text-sm">
        <a
          href={quoteUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="font-display font-medium underline-offset-4 hover:underline"
        >
          Envíos a todo México · Menudeo y mayoreo · Cotiza por WhatsApp
        </a>
      </Container>
    </div>
  );
}

function useActiveSection(ids: readonly string[], inCatalog: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids, inCatalog]);
  return active;
}

const sectionIds = navLinks.map((l) => l.id);

function Brand() {
  return (
    <Link href="/#inicio" aria-label="VALMARTI Soluciones Químicas, inicio" className="flex shrink-0 items-center">
      {/* Versión en blanco del logotipo horizontal, la del manual para fondo azul petróleo. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/valmarti-logo-horizontal-blanco.svg"
        alt="VALMARTI Soluciones Químicas"
        width={387}
        height={120}
        className="h-9 w-auto sm:h-11"
      />
    </Link>
  );
}

/** Entrar lleva a /cliente (spec 003). Con sesión muestra el primer nombre o «Mi cuenta». */
function AccountLink() {
  const session = useSession();
  const label = session?.signedIn ? (session.name ?? "Mi cuenta") : "Entrar";
  return (
    <Link
      href="/cliente"
      aria-label={session?.signedIn ? "Mi cuenta" : "Entrar a mi cuenta"}
      className="relative inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span className="relative">
        <UserRound className="size-6" strokeWidth={1.6} aria-hidden="true" />
        {session?.signedIn && (
          <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-primary bg-accent" aria-hidden="true" />
        )}
      </span>
      <span className="hidden xl:inline">{label}</span>
    </Link>
  );
}

/** Carrito del encabezado: lleva a /carrito y cuenta los SKU guardados en el navegador. */
function CartLink() {
  const items = useCart();
  const count = items?.length ?? 0;
  return (
    <Link
      href="/carrito"
      aria-label={count ? `Carrito, ${count} ${count === 1 ? "producto" : "productos"}` : "Carrito"}
      className="relative inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-2.5 font-display text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent"
    >
      <span className="relative">
        <ShoppingCart className="size-6" strokeWidth={1.6} aria-hidden="true" />
        {items !== null && (
          <span className="absolute -right-2 -top-1.5 flex min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-[18px] text-primary-deep">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      <span className="hidden xl:inline">Carrito</span>
    </Link>
  );
}

export function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 bg-primary">
      <Container className="flex h-16 max-w-[1440px] items-center lg:px-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/valmarti-logo-horizontal-blanco.svg"
          alt="VALMARTI Soluciones Químicas"
          width={387}
          height={120}
          className="h-9 w-auto sm:h-11"
        />
      </Container>
    </header>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const inCatalog = pathname.startsWith("/catalogo");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds, inCatalog);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = navLinks.filter((link) => link.id !== "productos");

  return (
    <header className={cn("sticky top-0 z-40 transition-shadow duration-300", scrolled && "shadow-md shadow-primary/10")}>
      {/* Barra principal: marca, buscador y acciones */}
      <div className="bg-primary">
        <Container className="flex h-16 max-w-[1440px] items-center gap-3 lg:gap-8 lg:px-10">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Abrir menú"
              className="-ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10 lg:hidden"
            >
              <Menu className="size-6" strokeWidth={1.6} />
            </SheetTrigger>
            <SheetContent side="left" className="flex h-dvh w-full flex-col p-6 sm:max-w-sm">
              <SheetTitle className="sr-only">Menú</SheetTitle>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/valmarti-logo-manual-azul-naranja.svg"
                alt="VALMARTI Soluciones Químicas"
                width={120}
                height={126}
                className="w-[120px] self-start"
              />
              <nav aria-label="Menú móvil" className="mt-6 flex-1 overflow-y-auto">
                <ul className="divide-y divide-border">
                  <li>
                    <SheetClose asChild>
                      <Link href={catalogHref()} className="block py-4 font-display text-xl font-semibold text-primary">
                        Catálogo
                      </Link>
                    </SheetClose>
                  </li>
                  {links.map((link) => (
                    <li key={link.id}>
                      <SheetClose asChild>
                        <Link href={`/#${link.id}`} className="block py-4 font-display text-xl font-semibold text-primary">
                          {link.label}
                        </Link>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              </nav>
              <Cta href={quoteUrl()} size="lg" className="w-full">
                <WhatsAppIcon className="size-6" />
                Cotizar por WhatsApp
              </Cta>
            </SheetContent>
          </Sheet>

          <Brand />

          <HeaderSearch className="mx-auto hidden max-w-[620px] md:block" />

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <AccountLink />
            <CartLink />
          </div>
        </Container>
        <Container className="pb-3 md:hidden">
          <HeaderSearch />
        </Container>
      </div>

      {/* Navegación */}
      <nav aria-label="Principal" className="hidden border-b border-border bg-background lg:block">
        <Container className="max-w-[1440px] lg:px-10">
          <ul className="-mx-3 flex h-12 items-center gap-1">
            <li>
              <Link
                href={catalogHref()}
                aria-current={inCatalog ? "page" : undefined}
                className={cn(
                  "relative flex h-12 items-center px-3 font-display text-sm font-semibold text-primary transition-colors hover:text-accent-ink",
                )}
              >
                Catálogo
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-accent transition-opacity",
                    inCatalog ? "opacity-100" : "opacity-0",
                  )}
                />
              </Link>
            </li>
            {links.map((link) => {
              const current = !inCatalog && active === link.id;
              return (
                <li key={link.id}>
                  <Link
                    href={`/#${link.id}`}
                    aria-current={current ? "true" : undefined}
                    className={cn(
                      "relative flex h-12 items-center px-3 font-display text-sm font-medium transition-colors hover:text-accent-ink",
                      current ? "text-primary" : "text-foreground",
                    )}
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-accent transition-opacity",
                        current ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </Link>
                </li>
              );
            })}
            <li className="ml-auto">
              <a
                href={quoteUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center gap-2 px-3 font-display text-sm font-semibold text-primary transition-colors hover:text-accent-ink"
              >
                <WhatsAppIcon className="size-5" />
                {site.whatsappDisplay}
              </a>
            </li>
          </ul>
        </Container>
      </nav>
    </header>
  );
}
