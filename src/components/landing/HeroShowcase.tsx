"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, FlaskConical } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { SkuImage } from "@/components/catalog/SkuImage";
import { trackListView, trackSelectItem } from "@/lib/analytics";
import { catalogHref, money } from "@/lib/catalog";
import type { HeroPick } from "@/lib/hero-picks";

import { HeroSphere } from "./HeroSphere";

/** Cuánto dura cada fase del ciclo (spec 016). */
export const SPHERE_MS = 5000;
export const LIST_MS = 10000;

function Thumb({ pick }: { pick: HeroPick }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white sm:size-12">
      {pick.imagen && !broken ? (
        <SkuImage
          key={pick.imagen}
          src={pick.imagen}
          size="chica"
          className="size-full object-contain"
          onBroken={() => setBroken(true)}
        />
      ) : (
        <FlaskConical className="size-5 text-primary/50" strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}

function PriceCard({ picks }: { picks: HeroPick[] }) {
  return (
    <section
      aria-label="Precios de algunos productos"
      className="w-full rounded-3xl border border-border bg-white p-3 shadow-xl sm:p-5"
    >
      <div className="flex items-baseline justify-between gap-3 px-2 pb-2">
        <p className="font-display text-xs font-semibold uppercase tracking-widest text-accent-ink">Precios de hoy</p>
        <p className="text-[10px] text-muted-foreground">MXN · antes de IVA</p>
      </div>
      <ul>
        {picks.map((pick, i) => (
          <motion.li
            key={pick.sku}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.08, duration: 0.3 } }}
          >
            <Link
              href={pick.href}
              onClick={() => trackSelectItem("hero", pick, i)}
              className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-ring sm:py-2"
            >
              <Thumb pick={pick} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-sm font-semibold text-primary">{pick.nombre}</span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="truncate">{pick.presentacion}</span>
                  {pick.mayoreo && (
                    <span className="shrink-0 rounded-full bg-soft-orange px-2 py-0.5 font-display text-[10px] font-semibold text-accent-ink">
                      Mayoreo
                    </span>
                  )}
                </span>
              </span>
              <span className="shrink-0 font-display text-sm font-semibold text-accent-ink">{money(pick.precio)}</span>
            </Link>
          </motion.li>
        ))}
      </ul>
      <Link
        href={catalogHref()}
        className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-4 font-display text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Ver catálogo completo
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

/**
 * Esfera del hero que tras 5 s se junta al centro y se convierte en una lista de precios;
 * a los 10 s vuelve. Con el cursor o el foco en la lista, la lista se queda. Con movimiento
 * reducido se muestra la lista fija (spec 016).
 */
export function HeroShowcase({ picks }: { picks: HeroPick[] }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"sphere" | "list">("sphere");
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (reduce || (phase === "list" && held)) return;
    const timer = window.setTimeout(
      () => setPhase((current) => (current === "sphere" ? "list" : "sphere")),
      phase === "sphere" ? SPHERE_MS : LIST_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase, held, reduce]);

  const shown = reduce ? "list" : phase;

  // Spec 017: `view_item_list` la primera vez que se abre la tarjeta en esta visita.
  const listSent = useRef(false);
  useEffect(() => {
    if (shown !== "list" || listSent.current) return;
    listSent.current = true;
    trackListView("hero", picks);
  }, [shown, picks]);

  return (
    <div
      className="absolute inset-0"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {shown === "sphere" ? (
          <motion.div
            key="sphere"
            className="absolute inset-0"
            initial={{ scale: 0.15, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] } }}
            exit={{ scale: 0.15, opacity: 0, rotate: 25, transition: { duration: 0.55, ease: [0.6, 0, 0.8, 0.4] } }}
          >
            <HeroSphere />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            className="absolute inset-0 flex items-center justify-center"
            initial={reduce ? false : { scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, transition: { type: "spring", duration: 0.6, bounce: 0.2 } }}
            exit={{ scale: 0.3, opacity: 0, transition: { duration: 0.35, ease: "easeIn" } }}
          >
            <PriceCard picks={picks} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
