"use client";

import { useEffect, useRef } from "react";

type GoogleId = {
  initialize: (options: Record<string, unknown>) => void;
  renderButton: (el: HTMLElement, options: Record<string, unknown>) => void;
  cancel: () => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";
let scriptPromise: Promise<GoogleId> | null = null;

function loadGoogle(): Promise<GoogleId> {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => (window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error("Google")));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Google"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Botón oficial de Google (Google Identity Services). Google entrega el token a la página
 * sin redirecciones; `onCredential` lo pasa a Supabase con `signInWithIdToken` y el nonce.
 * Google recibe el nonce con hash y Supabase compara con el nonce original.
 */
export function GoogleButton({
  clientId,
  onCredential,
  onUnavailable,
}: {
  clientId: string;
  onCredential: (credential: string, nonce: string) => void;
  onUnavailable: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onCredential, onUnavailable });

  useEffect(() => {
    handlers.current = { onCredential, onUnavailable };
  }, [onCredential, onUnavailable]);

  useEffect(() => {
    let cancelled = false;
    const nonce = crypto.randomUUID();

    Promise.all([loadGoogle(), sha256Hex(nonce)])
      .then(([google, hashedNonce]) => {
        const el = container.current;
        if (cancelled || !el) return;
        google.initialize({
          client_id: clientId,
          nonce: hashedNonce,
          ux_mode: "popup",
          auto_select: false,
          itp_support: true,
          use_fedcm_for_button: true,
          callback: (response: { credential?: string }) => {
            if (response.credential) handlers.current.onCredential(response.credential, nonce);
          },
        });
        el.replaceChildren();
        google.renderButton(el, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "center",
          locale: "es-419",
          width: Math.min(400, Math.max(240, Math.round(el.getBoundingClientRect().width))),
        });
      })
      .catch(() => handlers.current.onUnavailable());

    return () => {
      cancelled = true;
      window.google?.accounts?.id?.cancel();
    };
  }, [clientId]);

  return <div ref={container} className="flex min-h-11 w-full justify-center" />;
}
