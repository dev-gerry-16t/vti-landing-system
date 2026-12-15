"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Vuelve a pedir la página mientras el PDF se prepara. Cuando la página ya no lo
// muestra, se desmonta y deja de recargar. Se detiene sola después de `max` intentos.
export function AutoRefresh({ seconds = 3, max = 20 }: { seconds?: number; max?: number }) {
  const router = useRouter();

  useEffect(() => {
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      router.refresh();
      if (attempts >= max) window.clearInterval(timer);
    }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [router, seconds, max]);

  return null;
}
