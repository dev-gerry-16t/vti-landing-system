import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SignOutButton } from "@/components/account/SignOutButton";
import { firstName } from "@/lib/account";
import { catalogHref } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Mi cuenta | VALMARTI · Soluciones Químicas",
  robots: { index: false, follow: false },
};

// Provisional del spec 003: el panel completo (Resumen, Mis cotizaciones, Mi cuenta) llega con el spec 004.
async function Welcome() {
  const supabase = await createClient();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  const user = data.user;
  const name = firstName(user);

  return (
    <div className="rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-10">
      <h1 className="font-display text-3xl font-bold text-primary">{name ? `Hola, ${name}` : "Tu cuenta"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Entraste como <strong className="text-foreground">{user?.email}</strong>.
      </p>
      <p className="mt-6 max-w-prose text-base text-foreground/80">
        Muy pronto aquí verás tus cotizaciones y podrás volver a cotizar en un clic. Mientras tanto, arma tu pedido en
        el catálogo y solicita tu cotización desde el carrito.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={catalogHref()}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 font-display text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-hover"
        >
          Ir al catálogo
        </Link>
        <SignOutButton />
      </div>
    </div>
  );
}

export default function ClientePage() {
  return (
    <main className="bg-mist">
      <div className="mx-auto min-h-[calc(100vh-10rem)] w-full max-w-3xl px-5 py-12 sm:px-8 lg:py-20">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-white" />}>
          <Welcome />
        </Suspense>
      </div>
    </main>
  );
}
