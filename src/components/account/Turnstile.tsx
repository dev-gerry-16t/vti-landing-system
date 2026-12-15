"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile")));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Turnstile"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Captcha de Cloudflare (spec 003). Casi siempre es invisible: solo se muestra si Cloudflare duda.
 * El token sirve una vez; cambia `resetKey` después de usarlo para pedir otro.
 */
export function Turnstile({
  action,
  onToken,
  onError,
  resetKey = 0,
}: {
  action: string;
  onToken: (token: string | null) => void;
  /** Cloudflare no pudo comprobar el navegador (red, bloqueador o dominio no permitido). */
  onError?: () => void;
  resetKey?: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const callback = useRef(onToken);
  const failed = useRef(onError);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    callback.current = onToken;
    failed.current = onError;
  }, [onToken, onError]);

  useEffect(() => {
    if (!siteKey || !container.current) return;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !container.current || widget.current) return;
        widget.current = api.render(container.current, {
          sitekey: siteKey,
          action,
          appearance: "interaction-only",
          language: "es",
          callback: (token: string) => callback.current(token),
          "expired-callback": () => callback.current(null),
          "error-callback": () => {
            callback.current(null);
            failed.current?.();
          },
        });
      })
      .catch(() => {
        callback.current(null);
        failed.current?.();
      });
    return () => {
      cancelled = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey, action]);

  useEffect(() => {
    if (resetKey === 0 || !widget.current || !window.turnstile) return;
    callback.current(null);
    window.turnstile.reset(widget.current);
  }, [resetKey]);

  if (!siteKey) return null;
  return <div ref={container} className="flex justify-center empty:hidden" />;
}
