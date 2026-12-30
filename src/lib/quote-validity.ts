"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";

/**
 * Spec 027: la vigencia de la cotización la fija el dueño en el backoffice (spec 050 de la base).
 * Se lee una vez por visita con `quote_validity_days()`; si falla, los textos no dicen el número.
 */
let pending: Promise<number | null> | null = null;

function loadValidityDays(): Promise<number | null> {
  if (pending) return pending;
  const supabase = createClient();
  if (!supabase) return Promise.resolve(null);
  pending = Promise.resolve(supabase.rpc("quote_validity_days")).then(({ data, error }) => {
    const days = Number(data);
    if (error || !Number.isInteger(days) || days < 1) {
      pending = null;
      return null;
    }
    return days;
  });
  return pending;
}

export function useQuoteValidityDays(): number | null {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    void loadValidityDays().then((value) => {
      if (alive) setDays(value);
    });
    return () => {
      alive = false;
    };
  }, []);
  return days;
}

export function daysText(days: number): string {
  return days === 1 ? "1 día" : `${days} días`;
}

const longDate = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  timeZone: "America/Mexico_City",
});

/** «Es válida hasta el 3 de enero.» con la fecha que devolvió la cotización. */
export function validUntilText(validUntil: string): string {
  const date = new Date(validUntil);
  if (Number.isNaN(date.getTime())) return "";
  return `Es válida hasta el ${longDate.format(date)}.`;
}
