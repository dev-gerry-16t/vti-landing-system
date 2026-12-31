"use client";

import { useRouter } from "next/navigation";
import { Check, CheckCircle2, Info, Loader2, Minus, Plus, Recycle } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ContainerArt } from "@/components/checkout/ContainerArt";
import { cardClass, ErrorNote, errorMessage } from "@/components/checkout/shared";
import { money } from "@/lib/catalog";
import {
  containerKind,
  containerLabel,
  containerModeOf,
  containerReturnsPayload,
  containerWord,
  countsForMode,
  type CheckoutData,
  type CheckoutItem,
  type ContainerCounts,
  type ContainerMode,
} from "@/lib/checkout";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Envase a cambio (spec 028 de la landing, 053 de la base). El precio incluye el envase; quien recoge en sucursal
 * o recibe con nuestro reparto puede entregar sus envases vacíos y se le descuentan antes de IVA. Cada respuesta
 * se guarda sola (`checkout_save_container_returns`) y la página vuelve a leer el monto.
 */
export function ContainerReturns({ code, data, locked }: { code: string; data: CheckoutData; locked: boolean }) {
  const checkout = data.checkout!;
  const items = data.quote.items.filter((i) => i.containerExchange);
  if (items.length === 0) return null;

  if (!checkout.containerReturnsAllowed) {
    return (
      <p className="flex gap-3 rounded-2xl border border-border bg-mist/50 px-6 py-4 text-sm text-muted-foreground">
        <Recycle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        Tu pedido incluye los envases. Si recoges en sucursal o te lo llevamos con nuestro reparto, puedes traer tus
        envases vacíos y te los descontamos.
      </p>
    );
  }

  const pickup = checkout.fulfillment === "PICKUP";
  if (locked) return <Summary items={items} pickup={pickup} />;
  return <Editor code={code} items={items} pickup={pickup} />;
}

const savedCounts = (items: CheckoutItem[]): ContainerCounts =>
  Object.fromEntries(items.map((i) => [i.quoteItemId, i.containersReturned]));
// El ahorro se muestra antes de IVA, igual que el renglón «Envases a cambio» de «Tu pedido» (decisión del 31 dic 2026).
const unitSaving = (i: CheckoutItem) => i.containerPrice;
const savingOf = (items: CheckoutItem[], counts: ContainerCounts) =>
  Math.round(items.reduce((s, i) => s + (counts[i.quoteItemId] ?? 0) * i.containerPrice, 0) * 100) / 100;
const reminder = (pickup: boolean) =>
  `Recuerda traer tus envases vacíos, compatibles y en buen estado. De lo contrario, pagarás la diferencia al ${pickup ? "recoger" : "recibir"}.`;

function Editor({ code, items, pickup }: { code: string; items: CheckoutItem[]; pickup: boolean }) {
  const router = useRouter();
  const totalPieces = items.reduce((n, i) => n + i.quantity, 0);
  const [mode, setMode] = useState<ContainerMode>(() => containerModeOf(items));
  const [some, setSome] = useState<ContainerCounts>(() => savedCounts(items));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const counts = countsForMode(items, mode, some);
  const payloadKey = JSON.stringify(containerReturnsPayload(items, counts));
  const savedKey = useRef(payloadKey);
  const sequence = useRef(0);

  // Cada respuesta se guarda sola, medio segundo después del último clic. Solo cuenta la última llamada.
  useEffect(() => {
    if (payloadKey === savedKey.current) return;
    const mine = ++sequence.current;
    const timer = setTimeout(async () => {
      const supabase = createClient();
      if (!supabase) {
        setError("No pudimos conectar. Intenta de nuevo en un momento.");
        return;
      }
      setSaving(true);
      setError("");
      const { error: dbError } = await supabase.rpc("checkout_save_container_returns", {
        p_code: code,
        p_returns: JSON.parse(payloadKey),
      });
      if (mine !== sequence.current) return;
      setSaving(false);
      if (dbError) {
        setError(await errorMessage(dbError));
        return;
      }
      savedKey.current = payloadKey;
      router.refresh();
    }, 500);
    return () => clearTimeout(timer);
  }, [payloadKey, code, router]);

  const taking = items.reduce((n, i) => n + (counts[i.quoteItemId] ?? 0), 0);
  const where = pickup ? "tráelos a la sucursal" : "entrégaselos al repartidor al recibir tu pedido";

  const setCount = (id: string, max: number, n: number) => {
    setSome({ ...counts, [id]: Math.min(Math.max(n, 0), max) });
    setMode("some");
  };

  return (
    <section className={cardClass} aria-labelledby="envases">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mist text-primary">
          <Recycle className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 id="envases" className="font-display text-lg font-semibold text-primary">
            Trae tus envases y paga menos
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tu pedido incluye {totalPieces === 1 ? "un envase nuevo" : `${totalPieces} envases nuevos`}. Si ya tienes{" "}
            {totalPieces === 1 ? "el tuyo" : "los tuyos"}, {where} y ahorra.
          </p>
        </div>
      </div>

      {totalPieces === 1 ? (
        <SingleChoice item={items[0]} checked={mode !== "none"} onChange={(on) => setMode(on ? "all" : "none")} />
      ) : (
        <>
          <p className="mt-5 text-sm font-semibold text-foreground">¿Llevarás tus envases vacíos?</p>
          <div className="mt-3 space-y-2" role="radiogroup" aria-label="¿Llevarás tus envases vacíos?">
            <Option selected={mode === "none"} onSelect={() => setMode("none")} title="No, necesito envases nuevos">
              Mi pedido incluye todos los envases.
            </Option>
            <Option selected={mode === "all"} onSelect={() => setMode("all")} title="Sí, llevaré todos mis envases">
              Ahorra {money(savingOf(items, countsForMode(items, "all", {})))} en este pedido.
            </Option>
            <Option selected={mode === "some"} onSelect={() => setMode("some")} title="Solo llevaré algunos">
              {items.length === 1 ? "Elige cuántos llevarás." : "Elige cuáles llevarás."}
            </Option>
          </div>

          {mode !== "none" && (
            <ul className="mt-5 divide-y divide-border border-t border-border">
              {items.map((item) => (
                <ItemRow
                  key={item.quoteItemId}
                  item={item}
                  count={counts[item.quoteItemId] ?? 0}
                  onCount={(n) => setCount(item.quoteItemId, item.quantity, n)}
                />
              ))}
            </ul>
          )}
        </>
      )}

      {taking > 0 && (
        <div className="mt-4 space-y-2 rounded-xl bg-mist/60 p-4 text-sm">
          {totalPieces > 1 && (
            <>
              <Line label="Envases que llevarás" value={`${taking} de ${totalPieces}`} />
              <Line label="Envases nuevos que pagarás" value={String(totalPieces - taking)} />
            </>
          )}
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="flex items-center gap-2 font-semibold text-emerald-700">
              <CheckCircle2 className="size-5" aria-hidden="true" />
              Tu ahorro
              <span className="text-xs font-normal text-muted-foreground">antes de IVA</span>
            </span>
            <span className="font-display text-xl font-bold text-emerald-700">{money(savingOf(items, counts))}</span>
          </div>
        </div>
      )}

      <p className="mt-3 flex min-h-5 items-center gap-2 text-xs text-muted-foreground" aria-live="polite">
        {saving && (
          <>
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            Actualizando el monto…
          </>
        )}
      </p>
      {error && <ErrorNote>{error}</ErrorNote>}

      <p className="mt-2 flex gap-2 text-xs text-muted-foreground">
        <Info className="mt-px size-3.5 shrink-0" aria-hidden="true" />
        {reminder(pickup)}
      </p>
    </section>
  );
}

function SingleChoice({ item, checked, onChange }: { item: CheckoutItem; checked: boolean; onChange: (on: boolean) => void }) {
  const label = containerLabel(item.containerName);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "mt-5 flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors",
        checked ? "border-2 border-primary bg-primary/5" : "border-input hover:bg-mist/50",
      )}
    >
      <ContainerArt kind={containerKind(item.containerName)} className="h-16 w-12 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">
          Sí, llevaré mi {label.charAt(0).toLowerCase() + label.slice(1)}
        </span>
        <span className="block text-xs text-muted-foreground">Para {item.product}. No necesito un envase nuevo.</span>
        <span className="mt-1 block text-xs font-semibold text-emerald-700">Ahorra {money(unitSaving(item))}</span>
      </span>
      <Tick on={checked} />
    </button>
  );
}

function Option({
  selected,
  onSelect,
  title,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors",
        selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-input hover:bg-mist/50",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2",
          selected ? "border-primary" : "border-muted-foreground/50",
        )}
      >
        {selected && <span className="size-2 rounded-full bg-primary" />}
      </span>
      <span>
        <span className="block text-sm font-semibold text-foreground">{title}</span>
        <span className="block text-xs text-muted-foreground">{children}</span>
      </span>
    </button>
  );
}

function ItemRow({ item, count, onCount }: { item: CheckoutItem; count: number; onCount: (n: number) => void }) {
  const one = item.quantity === 1;
  const status =
    count === 0
      ? one
        ? "Recibirás un envase nuevo"
        : "Recibirás envases nuevos"
      : count === item.quantity
        ? one
          ? "Llevarás tu propio envase"
          : "Llevarás todos tus envases"
        : `Llevarás ${count} de ${item.quantity}`;
  return (
    <li className="flex items-center gap-4 py-4">
      <ContainerArt kind={containerKind(item.containerName)} className="h-16 w-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{containerLabel(item.containerName)}</p>
        <p className="text-xs text-muted-foreground">
          Necesitas {item.quantity} · {item.product}
        </p>
        <p className="mt-0.5 text-xs font-semibold text-emerald-700">Ahorra {money(unitSaving(item))} por envase</p>
        <p className="mt-1 text-xs text-muted-foreground">{status}</p>
      </div>
      {one ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={count > 0}
          aria-label={`Llevaré mi envase de ${item.product}`}
          onClick={() => onCount(count > 0 ? 0 : 1)}
          className="rounded-full p-1"
        >
          <Tick on={count > 0} />
        </button>
      ) : (
        <div className="flex items-center gap-2" role="group" aria-label={`Envases de ${item.product}`}>
          <Step label="Uno menos" disabled={count === 0} onClick={() => onCount(count - 1)}>
            <Minus className="size-4" aria-hidden="true" />
          </Step>
          <span className="w-8 text-center font-display text-lg font-semibold tabular-nums text-foreground">{count}</span>
          <Step label="Uno más" disabled={count >= item.quantity} onClick={() => onCount(count + 1)}>
            <Plus className="size-4" aria-hidden="true" />
          </Step>
        </div>
      )}
    </li>
  );
}

/** Con el comprobante en revisión: solo lo que marcó. */
function Summary({ items, pickup }: { items: CheckoutItem[]; pickup: boolean }) {
  const taking = items.filter((i) => i.containersReturned > 0);
  if (taking.length === 0) return null;
  return (
    <section className={cardClass} aria-labelledby="envases">
      <h2 id="envases" className="flex items-center gap-2 font-display text-base font-semibold text-primary">
        <Recycle className="size-4" aria-hidden="true" />
        Envases que llevarás {pickup ? "a la sucursal" : "al recibir"}
      </h2>
      <ul className="mt-3 space-y-1 text-sm">
        {taking.map((i) => (
          <li key={i.quoteItemId} className="flex justify-between gap-3">
            <span className="text-muted-foreground">{i.product}</span>
            <span className="font-semibold text-foreground">{containerWord(i.containerName, i.containersReturned)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm font-semibold text-emerald-700">
        Tu ahorro: {money(savingOf(items, savedCounts(items)))} antes de IVA
      </p>
      <p className="mt-2 text-xs text-muted-foreground">{reminder(pickup)}</p>
    </section>
  );
}

function Tick({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-full border-2",
        on ? "border-primary bg-primary text-white" : "border-muted-foreground/40",
      )}
    >
      {on && <Check className="size-3.5" aria-hidden="true" />}
    </span>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}

function Step({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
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
