import Link from "next/link";

import { catalogHref } from "@/lib/catalog";

export default function NotFound() {
  return (
    <main className="p-16 text-center">
      <h1 className="text-2xl text-primary">Esta página no está disponible.</h1>
      <p className="mt-3 text-sm text-muted-foreground">Revisa la dirección o vuelve al catálogo.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center rounded-full border border-input px-6 text-primary"
        >
          Ir al inicio
        </Link>
        <Link
          href={catalogHref()}
          className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-accent-foreground"
        >
          Ver todo el catálogo
        </Link>
      </div>
    </main>
  );
}
