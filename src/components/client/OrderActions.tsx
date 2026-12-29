"use client";

import { useRouter } from "next/navigation";
import { FileText, Loader2, PackageCheck, Upload } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ErrorNote, errorMessage, Field, fieldClass } from "@/components/checkout/shared";
import { actionClass, outlineClass } from "@/components/client/ClientChrome";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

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

const MAX_LABEL_BYTES = 10 * 1024 * 1024;

/**
 * «Subir mi guía» (spec 025): pedido «Yo mando mi guía» en preparación.
 * Manda foto o PDF, paquetería y número de guía a la Edge Function `my-customer-label`.
 */
export function CustomerLabelForm({ folio, replacing }: { folio: string; replacing: boolean }) {
  const router = useRouter();
  const [carrierName, setCarrierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (carrierName.trim().length < 2) {
      setError("Escribe el nombre de la paquetería.");
      return;
    }
    if (!file) {
      setError("Adjunta tu guía (foto o PDF).");
      return;
    }
    if (file.size > MAX_LABEL_BYTES) {
      setError("El archivo pesa más de 10 MB.");
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    const body = new FormData();
    body.append("folio", folio);
    body.append("carrier_name", carrierName.trim());
    body.append("tracking_number", trackingNumber.trim());
    body.append("file", file);
    setSending(true);
    setError("");
    const { error: fnError } = await supabase.functions.invoke("my-customer-label", { body });
    setSending(false);
    if (fnError) {
      setError(await errorMessage(fnError, "No pudimos subir tu guía. Intenta de nuevo."));
      return;
    }
    setDone(true);
    router.refresh();
  };

  if (done) {
    return (
      <p role="status" className="mt-4 rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary">
        Recibimos tu guía. La pegamos en tu pedido antes de entregarlo a tu paquetería.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-lg border border-border p-4" noValidate>
      <p className="font-semibold text-primary">{replacing ? "Cambiar mi guía" : "Sube tu guía"}</p>
      <p className="text-xs text-muted-foreground">
        Genera tu guía con la paquetería que prefieras, a tu dirección, y súbela aquí. Revisa que tu paquetería acepte estos productos.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Paquetería">
          <input value={carrierName} onChange={(e) => setCarrierName(e.target.value)} maxLength={80} placeholder="Estafeta, DHL, FedEx…" className={fieldClass} />
        </Field>
        <Field label="Número de guía" hint="Opcional">
          <input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} maxLength={80} className={fieldClass} />
        </Field>
        <Field label="Guía (foto o PDF, hasta 10 MB)" className="sm:col-span-2">
          <input
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className={cn(fieldClass, "py-2 file:mr-3 file:rounded-md file:border-0 file:bg-mist file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary")}
          />
        </Field>
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
      <button type="submit" disabled={sending} className={actionClass}>
        {sending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Upload className="size-4" aria-hidden="true" />}
        {replacing ? "Cambiar mi guía" : "Subir mi guía"}
      </button>
    </form>
  );
}
