"use client";

import { Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const variants = {
  button:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-white px-5 font-display text-sm font-semibold text-primary transition-colors hover:bg-mist",
  // Igual que un renglón del menú del panel.
  nav: "flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-primary transition-colors hover:bg-background",
};

export function SignOutButton({ className, variant = "button" }: { className?: string; variant?: keyof typeof variants }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    await createClient()?.auth.signOut();
    router.replace("/");
    router.refresh();
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={cn(
        variants[variant],
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50",
        className,
      )}
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <LogOut className="size-4" aria-hidden="true" />}
      Cerrar sesión
    </button>
  );
}
