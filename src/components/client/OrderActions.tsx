"use client";

import { useRouter } from "next/navigation";
import { FileText, Loader2, PackageCheck } from "lucide-react";
import { useState } from "react";

import { errorMessage } from "@/components/checkout/shared";
import { actionClass, outlineClass } from "@/components/client/ClientChrome";
import { createClient } from "@/lib/supabase/client";

/** «Ya lo recibí» (spec 020): `confirm_my_order_received`. */
export function ReceivedButton({ folio }: { folio: string }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const confirm = async () => {
    const supabase = createClient();
    if (!supabase) return;
    setSending(true);
    setError("");
    const { error: dbError } = await supabase.rpc("confirm_my_order_received", { p_folio: folio });
    setSending(false);
    if (dbError) {
      setError(await errorMessage(dbError));
      return;
    }
    router.refresh();
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" onClick={confirm} disabled={sending} className={actionClass}>
        {sending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <PackageCheck className="size-4" aria-hidden="true" />}
        Ya lo recibí
      </button>
      {error && (
        <p role="alert" className="text-xs font-semibold text-accent-ink">
          {error}
        </p>
      )}
    </div>
  );
}

/** «Ver guía»: la Edge Function `my-shipment-label` da una URL firmada por 5 minutos. */
export function LabelButton({ shipmentId }: { shipmentId: string }) {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState("");

  const open = async () => {
    const supabase = createClient();
    if (!supabase) return;
    // La pestaña se abre antes de esperar la URL: si no, el navegador la bloquea como ventana emergente.
    const tab = window.open("", "_blank");
    setOpening(true);
    setError("");
    const { data, error: fnError } = await supabase.functions.invoke<{ url?: string }>("my-shipment-label", {
      body: { shipment_id: shipmentId },
    });
    setOpening(false);
    if (fnError || !data?.url) {
      tab?.close();
      setError(fnError ? await errorMessage(fnError, "No pudimos abrir la guía. Intenta de nuevo.") : "No pudimos abrir la guía.");
      return;
    }
    if (tab) tab.location.href = data.url;
    else window.location.href = data.url;
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button type="button" onClick={open} disabled={opening} className={outlineClass}>
        {opening ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <FileText className="size-4" aria-hidden="true" />}
        Ver guía
      </button>
      {error && (
        <p role="alert" className="text-xs font-semibold text-accent-ink">
          {error}
        </p>
      )}
    </div>
  );
}
