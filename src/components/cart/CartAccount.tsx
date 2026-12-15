"use client";

import { useState } from "react";
import { LogIn, UserRound } from "lucide-react";

import { SignInForm } from "@/components/account/SignIn";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useSession } from "@/lib/session-store";
import { createClient } from "@/lib/supabase/client";

/**
 * Tarjeta del carrito: con sesión dice con qué cuenta se cotiza; sin sesión, abre el acceso en un modal
 * y se queda en el carrito al entrar.
 */
export function CartAccount() {
  const session = useSession();
  const [open, setOpen] = useState(false);

  // Primer render (sin leer la sesión todavía): un hueco del mismo alto para que no brinque.
  if (session === null) {
    return <div className="mb-5 h-[76px] rounded-2xl border border-border bg-background" aria-hidden="true" />;
  }

  if (session.signedIn) {
    const label = session.name ?? session.email ?? "tu cuenta";
    return (
      <section aria-label="Tu cuenta" className="mb-5 flex items-center gap-3 rounded-2xl border border-border bg-background p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary font-display text-base font-semibold text-primary-foreground">
          {label.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Cotizas como</p>
          <p className="truncate font-display text-sm font-semibold text-primary">{label}</p>
          {session.name && session.email && <p className="truncate text-[11px] text-muted-foreground">{session.email}</p>}
        </div>
        <button
          type="button"
          onClick={() => createClient()?.auth.signOut()}
          className="shrink-0 self-start text-[11px] font-semibold text-muted-foreground hover:text-primary hover:underline"
        >
          ¿No eres tú?
        </button>
      </section>
    );
  }

  return (
    <>
      <section aria-label="Inicia sesión" className="mb-5 flex items-center gap-3 rounded-2xl border border-border bg-background p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mist text-primary">
          <UserRound className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold text-primary">Inicia sesión</p>
          <p className="text-[11px] leading-snug text-muted-foreground">Cotiza en un clic y guarda tus cotizaciones.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/30 px-3.5 py-2 font-display text-xs font-semibold text-primary transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-ring"
        >
          <LogIn className="size-3.5" aria-hidden="true" />
          Entrar
        </button>
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] max-w-md overflow-y-auto rounded-3xl border-border p-6 sm:p-8">
          <DialogTitle className="sr-only">Inicia sesión</DialogTitle>
          {open && <SignInForm next="/carrito" onSignedIn={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
