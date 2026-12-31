"use client";

import { useRouter } from "next/navigation";
import { Loader2, Minus, Plus, Recycle } from "lucide-react";
import { useState, type ReactNode } from "react";

import { outlineClass } from "@/components/client/ClientChrome";
import { cardClass, ErrorNote, errorMessage } from "@/components/checkout/shared";
import { money } from "@/lib/catalog";
import {
  containerCreditPreview,
  containerReturnsPayload,
  containerWord,
  type CheckoutData,
  type ContainerCounts,
} from "@/lib/checkout";
import { createClient } from "@/lib/supabase/client";

/**
 * Envase a cambio (spec 028 de la landing, 053 de la base). El precio ya incluye el envase; quien recoge en
 * sucursal o recibe con nuestro reparto puede entregar sus envases vacíos y se le descuentan antes de IVA.
 */
export function ContainerReturns({ code, data, locked }: { code: string; data: CheckoutData; locked: boolean }) {
  const checkout = data.checkout!;
  const items = data.quote.items.filter((i) => i.containerExchange);
  const saved = Object.fromEntries(items.map((i) => [i.quoteItemId, i.containersReturned]));
  const [counts, setCounts] = useState<ContainerCounts>(saved);

  if (items.length === 0) return null;

  if (!checkout.containerReturnsAllowed) {
    return (
      <p className="flex gap-3 rounded-2xl border border-border bg-mist/50 px-6 py-4 text-sm text-muted-foreground">
        <Recycle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        El precio incluye el envase. Si recoges en sucursal o te lo llevamos con nuestro reparto, puedes traer tus envases
        vacíos y te los descontamos.
      </p>
    );
  }

  if (locked) {
    const pieces = items.reduce((n, i) => n + i.containersReturned, 0);
    if (pieces === 0) return null;
    return (
      <section className={cardClass} aria-labelledby="envases">
        <Title />
        <ul className="mt-3 space-y-1 text-sm">
          {items
            .filter((i) => i.containersReturned > 0)
            .map((i) => (
              <li key={i.quoteItemId} className="flex justify-between gap-3">
                <span className="text-muted-foreground">{i.product}</span>
                <span className="font-semibold text-foreground">{containerWord(i.containerName, i.containersReturned)}</span>
              </li>
            ))}
        </ul>
        <Fine />
      </section>
    );
  }

  return <Editor code={code} data={data} counts={counts} setCounts={setCounts} saved={saved} />;
}

function Editor({
  code,
  data,
  counts,
  setCounts,
  saved,
}: {
  code: string;
  data: CheckoutData;
  counts: ContainerCounts;
  setCounts: (c: ContainerCounts) => void;
  saved: ContainerCounts;
}) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const items = data.quote.items.filter((i) => i.containerExchange);
  const preview = containerCreditPreview(items, counts);
  const changed = items.some((i) => (counts[i.quoteItemId] ?? 0) !== (saved[i.quoteItemId] ?? 0));

  const setCount = (id: string, max: number, n: number) => {
    setCounts({ ...counts, [id]: Math.min(Math.max(n, 0), max) });
    setError("");
  };

  const save = async () => {
    const supabase = createClient();
    if (!supabase) {
      setError("No pudimos conectar. Intenta de nuevo en un momento.");
      return;
    }
    setSending(true);
    setError("");
    const { error: dbError } = await supabase.rpc("checkout_save_container_returns", {
      p_code: code,
      p_returns: containerReturnsPayload(items, counts),
    });
    setSending(false);
    if (dbError) {
      setError(await errorMessage(dbError));
      return;
    }
    router.refresh();
  };

  return (
    <section className={cardClass} aria-labelledby="envases">
      <Title />
      <p className="mt-2 text-sm text-muted-foreground">
        El precio incluye el envase. Si traes tus envases vacíos, te descontamos cada uno antes de IVA.
      </p>

      <ul className="mt-4 divide-y divide-border">
        {items.map((item) => {
          const n = counts[item.quoteItemId] ?? 0;
          return (
            <li key={item.quoteItemId} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium text-foreground">{item.product}</p>
                <p className="text-xs text-muted-foreground">
                  {item.containerName} · {money(item.containerPrice)} + IVA c/u · llevas {item.quantity}
                </p>
              </div>
              <div className="flex items-center gap-2" role="group" aria-label={`Envases de ${item.product}`}>
                <StepButton label="Uno menos" disabled={n === 0} onClick={() => setCount(item.quoteItemId, item.quantity, n - 1)}>
                  <Minus className="size-4" aria-hidden="true" />
                </StepButton>
                <span className="w-8 text-center font-semibold tabular-nums text-foreground" aria-live="polite">
                  {n}
                </span>
                <StepButton
                  label="Uno más"
                  disabled={n >= item.quantity}
                  onClick={() => setCount(item.quoteItemId, item.quantity, n + 1)}
                >
                  <Plus className="size-4" aria-hidden="true" />
                </StepButton>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-sm text-foreground">
          {preview.pieces > 0 ? (
            <>
              Descuento: <span className="font-semibold">{money(preview.credit)}</span>{" "}
              <span className="text-muted-foreground">antes de IVA</span>
            </>
          ) : (
            <span className="text-muted-foreground">Sin envases a cambio.</span>
          )}
        </p>
        <button type="button" onClick={save} disabled={sending || !changed} className={outlineClass}>
          {sending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {changed ? "Aplicar al monto" : "Aplicado"}
        </button>
      </div>
      {error && (
        <div className="mt-3">
          <ErrorNote>{error}</ErrorNote>
        </div>
      )}
      <Fine />
    </section>
  );
}

function Title() {
  return (
    <h2 id="envases" className="flex items-center gap-2 font-display text-base font-semibold text-primary">
      <Recycle className="size-4" aria-hidden="true" />
      ¿Traes tus envases a cambio?
    </h2>
  );
}

function Fine() {
  return (
    <p className="mt-3 text-xs text-muted-foreground">
      Si al recibir no traes los envases o vienen dañados, pagas la diferencia ahí: el envase con IVA.
    </p>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-full border border-input text-primary hover:bg-mist disabled:opacity-40"
    >
      {children}
    </button>
  );
}
