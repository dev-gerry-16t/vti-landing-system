"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, RotateCcw } from "lucide-react";

import { outlineClass } from "@/components/client/ClientChrome";
import type { CartCheck } from "@/lib/cart";
import { cart } from "@/lib/cart-store";
import { parseQuoteLines } from "@/lib/client-panel";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/**
 * «Volver a cotizar» (spec 004): lee los renglones de la cotización, pide al catálogo el nombre, la foto
 * y el precio vigentes, los suma al carrito y lleva al carrito. Lo que ya no se publica no se agrega.
 */
export function RequoteButton({ quoteId, folio, className }: { quoteId: string; folio: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [partial, setPartial] = useState(false);

  async function onClick() {
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    setMessage(null);
    setPartial(false);
    try {
      const { data, error } = await supabase.rpc("my_quote_items", { p_quote_id: quoteId });
      const lines = parseQuoteLines(data);
      if (error || lines.length === 0) {
        setMessage("No pudimos leer los productos de esta cotización. Intenta de nuevo.");
        return;
      }
      const response = await fetch("/api/carrito", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skus: lines.map((line) => line.sku) }),
      });
      if (!response.ok) {
        setMessage("El catálogo no respondió. Intenta en un momento.");
        return;
      }
      const { items } = (await response.json()) as { items: Record<string, CartCheck | null> };
      const now = new Date().toISOString();
      const missing: string[] = [];
      for (const line of lines) {
        const fresh = items[line.sku];
        if (!fresh) {
          missing.push(line.sku);
          continue;
        }
        cart.add({ sku: line.sku, quantity: line.quantity, ...fresh, addedAt: now });
      }
      if (missing.length === lines.length) {
        setMessage(`Los productos de ${folio} ya no están disponibles. Escríbenos por WhatsApp.`);
        return;
      }
      if (missing.length > 0) {
        const added = lines.length - missing.length;
        setMessage(
          `Agregamos ${added} ${added === 1 ? "producto" : "productos"} al carrito. ${missing.length} ya no ${missing.length === 1 ? "está disponible" : "están disponibles"}.`,
        );
        setPartial(true);
        return;
      }
      router.push("/carrito");
    } catch {
      setMessage("No hay conexión. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn("flex flex-col", className)}>
      <button type="button" onClick={onClick} disabled={busy} className={outlineClass}>
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <RotateCcw className="size-4" aria-hidden="true" />}
        Volver a cotizar
      </button>
      {message && (
        <p role="alert" className="mt-2 max-w-xs text-xs text-accent-ink">
          {message}{" "}
          {partial && (
            <Link href="/carrito" className="font-semibold text-primary underline">
              Ir al carrito
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
