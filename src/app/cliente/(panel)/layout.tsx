import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Suspense, type ReactNode } from "react";

import { ClientNav } from "@/components/client/ClientNav";
import { catalogHref } from "@/lib/catalog";
import { loadAccount } from "@/lib/client-data";
import { initials } from "@/lib/client-panel";

export const metadata: Metadata = {
  title: "Mi cuenta | VALMARTI · Soluciones Químicas",
  robots: { index: false, follow: false },
};

/** Inicial, nombre y correo de la cuenta en la barra lateral. */
async function Identity() {
  const account = await loadAccount();
  if (!account) return null;
  return (
    <>
      <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary font-display text-primary-foreground">
        {initials(account.displayName)}
      </div>
      <p className="truncate font-display text-sm font-semibold text-primary">{account.displayName}</p>
      <p className="mt-1 truncate text-xs text-muted-foreground">{account.email}</p>
    </>
  );
}

/** Panel del cliente (spec 004). La sesión la exige el proxy; sin ella, /cliente/entrar. */
export default function ClientPanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="system-type min-h-[85dvh] bg-mist/55">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[225px_minmax(0,1fr)] lg:gap-10 lg:px-12 lg:py-9">
        <aside className="min-w-0">
          <div className="mb-5 hidden min-h-[104px] border-b border-border pb-6 lg:block">
            <Suspense fallback={<div className="size-12 animate-pulse rounded-full bg-background" />}>
              <Identity />
            </Suspense>
          </div>
          {/* Lee la URL: en rutas con folio (spec 020) se resuelve al pedirla, no al prerenderizar. */}
          <Suspense fallback={<div className="h-11 lg:h-72" aria-hidden="true" />}>
            <ClientNav />
          </Suspense>
          <div className="mt-8 hidden rounded-lg border border-primary/15 bg-background p-4 lg:block">
            <p className="font-display text-sm font-semibold text-primary">¿Seguimos con tu fórmula?</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Encuentra esencias, colorantes y materia prima para tu siguiente proyecto.
            </p>
            <Link href={catalogHref()} className="mt-4 flex items-center gap-2 text-xs font-semibold text-accent-ink">
              Explorar catálogo <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
