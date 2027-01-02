"use client";

import { useRouter } from "next/navigation";
import { FileUp, Loader2, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { actionClass, outlineClass } from "@/components/client/ClientChrome";
import {
  cardClass,
  CopyRow,
  ErrorNote,
  Field,
  fieldClass,
  localDateTimeValue,
  StepTitle,
  errorMessage,
} from "@/components/checkout/shared";
import { track } from "@/lib/analytics";
import { money } from "@/lib/catalog";
import { freightServiceShort, longDate, longDateTime, type CheckoutData } from "@/lib/checkout";
import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 10 * 1024 * 1024;

/** Paso 2 del checkout: datos para transferir y comprobante (Edge Function `checkout-proof`). */
export function PaymentStep({ code, data }: { code: string; data: CheckoutData }) {
  const checkout = data.checkout!;
  const expired = data.state === "EXPIRED";
  return (
    <section className={cardClass} aria-labelledby="paso-pago">
      <div id="paso-pago">
        <StepTitle number={2} title="Transfiere y sube tu comprobante" />
      </div>

      <div className="mt-5 rounded-xl bg-primary px-5 py-4 text-white">
        <p className="text-xs uppercase tracking-wide text-white/75">Monto a transferir</p>
        <p className="font-display text-3xl font-bold">{money(checkout.amountDue)}</p>
        {checkout.fulfillment === "FREIGHT_COLLECT" && (
          <p className="mt-1 text-xs text-white/80">El flete no va aquí: lo pagas a la fletera al recibir.</p>
        )}
      </div>

      <dl className="mt-4 divide-y divide-border">
        <CopyRow label="Banco" value={data.account.bankName} />
        <CopyRow label="Titular" value={data.account.accountHolder} />
        <CopyRow label="CLABE" value={data.account.clabe} />
        <CopyRow label="Cuenta" value={data.account.accountNumber} />
        <CopyRow label="Concepto" value={data.quote.folio} />
      </dl>

      {checkout.fulfillment === "FREIGHT_COLLECT" && <FreightBox code={code} data={data} />}

      <ProofForm code={code} data={data} expired={expired} />
    </section>
  );
}

/** Precio del flete: el cliente lo pide y el personal lo captura en el backoffice (spec 024). */
export function FreightBox({ code, data }: { code: string; data: CheckoutData }) {
  const router = useRouter();
  const checkout = data.checkout!;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const request = async () => {
    const supabase = createClient();
    if (!supabase) return;
    setSending(true);
    setError("");
    const { error: dbError } = await supabase.rpc("checkout_request_freight_quote", { p_code: code });
    setSending(false);
    if (dbError) {
      setError(await errorMessage(dbError));
      return;
    }
    router.refresh();
  };

  const quotes = checkout.freightQuotes;
  return (
    <div className="mt-5 rounded-xl border border-border p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Truck className="size-4" aria-hidden="true" />
        Precio del flete
      </p>
      {quotes.length > 0 ? (
        <ul className="mt-2 space-y-1 text-sm">
          {quotes.map((q) => (
            <li key={q.service} className="flex justify-between gap-3">
              <span className="text-muted-foreground">
                {q.carrierName} · {freightServiceShort[q.service]}
                {q.service === checkout.freightService && " (lo que elegiste)"}
              </span>
              <span className="font-semibold text-foreground">{money(q.amount)}</span>
            </li>
          ))}
          <li className="pt-1 text-xs text-muted-foreground">Lo pagas a la fletera al recibir. Puede variar si cambia el peso.</li>
        </ul>
      ) : checkout.freightQuoteRequestedAt ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Lo pediste el {longDateTime(checkout.freightQuoteRequestedAt)}. Te lo mostramos aquí en cuanto lo tengamos, en
          horario de atención.
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted-foreground">
            Si quieres saber cuánto cobra la fletera antes de pagar, te lo cotizamos. Puedes pagar ahora o esperar el precio.
          </p>
          <button type="button" onClick={request} disabled={sending} className={`${outlineClass} mt-3`}>
            {sending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            Quiero saber el precio del flete
          </button>
        </>
      )}
      {error && (
        <div className="mt-3">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}
    </div>
  );
}

function ProofForm({ code, data, expired }: { code: string; data: CheckoutData; expired: boolean }) {
  const router = useRouter();
  const checkout = data.checkout!;
  const [file, setFile] = useState<File | null>(null);
  // Sigue al monto a transferir (cambia con la entrega o los envases a cambio) hasta que el cliente escribe otro.
  const [typedAmount, setTypedAmount] = useState<string | null>(null);
  const amount = typedAmount ?? checkout.amountDue.toFixed(2);
  const [paidAt, setPaidAt] = useState(() => (expired ? "" : localDateTimeValue(new Date())));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const maxDate = localDateTimeValue(expired ? new Date(data.quote.validUntil) : new Date());

  const declared = Number(amount);
  const differs = Number.isFinite(declared) && declared > 0 && Math.abs(declared - checkout.amountDue) >= 0.01;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) {
      setError("Adjunta tu comprobante.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("El archivo pesa más de 10 MB.");
      return;
    }
    if (expired && !paidAt) {
      setError(`Escribe la fecha de tu transferencia: debe ser antes del ${longDate(data.quote.validUntil)}.`);
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("No pudimos conectar. Intenta de nuevo en un momento.");
      return;
    }
    const body = new FormData();
    body.set("code", code);
    body.set("file", file);
    if (amount.trim()) body.set("declared_amount", amount.trim());
    // La Ciudad de México no tiene horario de verano desde 2022: siempre UTC-6.
    if (paidAt) body.set("declared_paid_at", `${paidAt}:00-06:00`);

    setSending(true);
    setError("");
    const { error: fnError } = await supabase.functions.invoke("checkout-proof", { body });
    setSending(false);
    if (fnError) {
      setError(await errorMessage(fnError, "No pudimos subir tu comprobante. Intenta de nuevo en un momento."));
      return;
    }
    track("add_payment_info", { currency: "MXN", value: checkout.amountDue, payment_type: "transferencia" });
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 border-t border-border pt-6" noValidate>
      <Field label="Comprobante" hint="Foto o PDF, hasta 10 MB">
        <input
          type="file"
          accept="image/jpeg,image/png,application/pdf"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setError("");
          }}
          className="mt-2 block w-full rounded-lg border border-dashed border-input bg-white p-3 text-sm font-normal text-foreground file:mr-3 file:rounded-full file:border-0 file:bg-mist file:px-4 file:py-2 file:text-xs file:font-semibold file:text-primary"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Monto que transferiste">
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              setTypedAmount(e.target.value.replace(/[^\d.]/g, ""));
              setError("");
            }}
            className={fieldClass}
          />
        </Field>
        <Field label="Fecha y hora de la transferencia" hint={expired ? undefined : "Opcional"}>
          <input
            type="datetime-local"
            value={paidAt}
            max={maxDate}
            onChange={(e) => {
              setPaidAt(e.target.value);
              setError("");
            }}
            className={fieldClass}
          />
        </Field>
      </div>
      {differs && (
        <p className="rounded-lg bg-soft-orange px-3 py-2 text-xs text-accent-ink">
          El monto no coincide con {money(checkout.amountDue)}. Puedes enviarlo así: lo revisamos y te avisamos si falta algo.
        </p>
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      <button type="submit" disabled={sending} className={actionClass}>
        {sending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <FileUp className="size-4" aria-hidden="true" />}
        Enviar comprobante
      </button>
      <p className="text-xs text-muted-foreground">
        Revisamos tu pago en horario de atención. En esta misma página ves cuando quede confirmado; tu pedido se aparta en ese momento.
      </p>
    </form>
  );
}
