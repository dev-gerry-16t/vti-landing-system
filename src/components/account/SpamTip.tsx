import { Inbox } from "lucide-react";

import { cn } from "@/lib/utils";

/** Aviso para todo lugar donde decimos "te enviamos un correo": el primero suele caer en spam. */
export function SpamTip({ className }: { className?: string }) {
  return (
    <p className={cn("flex gap-2.5 rounded-xl border border-accent/30 bg-soft-orange px-4 py-3 text-left text-xs leading-relaxed text-primary", className)}>
      <Inbox className="mt-0.5 size-4 shrink-0 text-accent-ink" aria-hidden="true" />
      <span>
        <strong>¿No lo ves?</strong> Revisa tu carpeta de <strong>Spam</strong> o <strong>Correo no deseado</strong> y
        márcalo como «No es spam» para que los siguientes lleguen a tu bandeja.
      </span>
    </p>
  );
}
