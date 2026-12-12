"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";

import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { quoteUrl } from "@/config/site";
import { navLinks } from "@/data/content";
import { catalogHref } from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { Container, Cta, WhatsAppIcon } from "./primitives";

export function AnnouncementBar() {
  return (
    <div className="bg-primary text-primary-foreground">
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

function useActiveSection(ids: readonly string[], compact: boolean) {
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
  }, [ids, compact]);
  return active;
}

const sectionIds = navLinks.map((l) => l.id);

export function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background">
      <Container className="flex h-[80px] max-w-[1440px] items-center lg:px-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/valmarti-isotipo-naranja.svg" alt="VALMARTI" width={44} height={44} className="size-11" />
      </Container>
    </header>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const compact = pathname.startsWith("/catalogo");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds, compact);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled
          ? "border-border bg-background/80 backdrop-blur-md"
          : "border-transparent bg-background",
      )}
    >
      <Container
        className={cn(
          "flex items-center justify-between gap-4",
          compact ? "h-[80px] max-w-[1440px] lg:px-12" : "h-[72px] lg:h-[184px]",
        )}
      >
        <Link href="/#inicio" aria-label="VALMARTI Soluciones Químicas, inicio" className="shrink-0 py-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/valmarti-logo-manual-azul-naranja.svg"
            alt="VALMARTI Soluciones Químicas"
            width={150}
            height={158}
            className={compact ? "hidden" : "hidden w-[150px] lg:block"}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/valmarti-isotipo-naranja.svg"
            alt="VALMARTI"
            width={44}
            height={44}
            className={cn("size-11", !compact && "lg:hidden")}
          />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            <li>
              <Link
                href={catalogHref()}
                className={cn(
                  "rounded-full px-3 py-2 font-display text-sm font-semibold",
                  compact ? "bg-soft-orange text-primary" : "text-primary",
                )}
              >
                Catálogo
              </Link>
            </li>
            {navLinks
              .filter((link) => link.id !== "productos")
              .map((link) => (
                <li key={link.id}>
                  <Link
                    href={`/#${link.id}`}
                    aria-current={!compact && active === link.id ? "true" : undefined}
                    className={cn(
                      "relative rounded-full px-3 py-2 font-display text-sm font-medium transition-colors hover:text-primary",
                      !compact && active === link.id ? "text-primary" : "text-foreground/80",
                    )}
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent transition-opacity",
                        !compact && active === link.id ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="Abrir menú"
              className="inline-flex size-11 items-center justify-center rounded-full border border-input text-primary lg:hidden"
            >
              <Menu className="size-5" strokeWidth={1.5} />
            </SheetTrigger>
            <SheetContent side="right" className="flex h-dvh w-full flex-col p-6 sm:max-w-none">
              <SheetTitle className="sr-only">Menú</SheetTitle>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/valmarti-logo-manual-azul-naranja.svg"
                alt="VALMARTI Soluciones Químicas"
                width={150}
                height={158}
                className="w-[150px] self-start"
              />
              <nav aria-label="Menú móvil" className="mt-8 flex-1 overflow-y-auto">
                <ul className="divide-y divide-border">
                  <li>
                    <SheetClose asChild>
                      <Link href={catalogHref()} className="block py-4 font-display text-2xl font-semibold text-primary">
                        Catálogo
                      </Link>
                    </SheetClose>
                  </li>
                  {navLinks
                    .filter((link) => link.id !== "productos")
                    .map((link) => (
                      <li key={link.id}>
                        <SheetClose asChild>
                          <Link
                            href={`/#${link.id}`}
                            className="block py-4 font-display text-2xl font-semibold tracking-tight text-primary"
                          >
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
        </div>
      </Container>
    </header>
  );
}
