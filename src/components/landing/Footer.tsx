import Link from "next/link";

import { quoteUrl, site } from "@/config/site";
import { categories } from "@/data/categories";
import { catalogHref } from "@/lib/catalog";

import { Container, WhatsAppIcon } from "./primitives";

const company = [
  { label: "Nosotros", href: "/#nosotros" },
  { label: "Mayoreo", href: "/#mayoreo" },
  { label: "Cómo comprar", href: "/#como-comprar" },
];

const linkClass =
  "inline-flex min-h-8 items-center text-sm text-primary-foreground/85 underline-offset-4 hover:text-primary-foreground hover:underline";
const titleClass = "font-display text-xs font-semibold tracking-widest text-accent uppercase";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2.4fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/valmarti-logo-blanco.svg"
              alt="VALMARTI Soluciones Químicas"
              loading="lazy"
              width={160}
              height={169}
              className="w-[160px]"
            />
            <p className="mt-6 max-w-xs text-base text-primary-foreground/85">{site.slogan}</p>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.3fr_1fr]">
            <nav aria-label="Productos">
              <h2 className={titleClass}>Productos</h2>
              <ul className="mt-4 grid grid-cols-1 gap-x-4">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={catalogHref()} className={linkClass}>
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Empresa">
              <h2 className={titleClass}>Empresa</h2>
              <ul className="mt-4">
                {company.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className={titleClass}>Contacto</h2>
              <ul className="mt-4">
                <li>
                  <a href={quoteUrl()} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    WhatsApp {site.whatsappDisplay}
                  </a>
                </li>
                <li>
                  <a href={site.phoneHref} className={linkClass}>
                    Tel. {site.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={site.websiteUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {site.website}
                  </a>
                </li>
                <li>
                  <a href={site.emailHref} className={linkClass}>
                    {site.email}
                  </a>
                </li>
                <li className="flex min-h-8 items-center text-sm text-primary-foreground/85">{site.address}</li>
              </ul>
            </div>
            <div>
              <h2 className={titleClass}>Redes sociales</h2>
              <p className="mt-4 text-sm text-primary-foreground/85">{site.socials}</p>
            </div>
          </div>
        </div>

        <p className="mt-14 border-t border-primary-foreground/15 pt-6 text-sm text-primary-foreground/85">
          © 2026 VALMARTI · Soluciones Químicas · Aviso de privacidad
        </p>
      </Container>
    </footer>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href={quoteUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Cotizar por WhatsApp"
      className="group fixed right-4 bottom-4 z-50 flex items-center gap-3 sm:right-6 sm:bottom-6"
    >
      <span
        role="tooltip"
        className="pointer-events-none hidden rounded-full bg-primary px-4 py-2 font-display text-sm font-medium text-primary-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
      >
        ¿Te ayudamos a cotizar?
      </span>
      <span className="relative isolate flex size-14 items-center justify-center rounded-full bg-whatsapp text-primary-deep fab-pulse transition-transform duration-200 group-hover:scale-105">
        <WhatsAppIcon className="size-7" />
      </span>
    </a>
  );
}
