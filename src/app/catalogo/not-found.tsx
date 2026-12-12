import Link from "next/link";

import { catalogHref } from "@/lib/catalog";

export default function CatalogNotFound() {
  return (
    <main className="p-16 text-center">
      <h1 className="text-2xl text-primary">Esta categoría no está en el catálogo.</h1>
      <Link
        href={catalogHref()}
        className="mt-5 inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-accent-foreground"
      >
        Ver todo el catálogo
      </Link>
    </main>
  );
}
