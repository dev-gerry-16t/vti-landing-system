"use client";

import { suggestEmail } from "@/lib/email-typo";

/** "¿Quisiste decir …@hotmail.com?" debajo del campo de correo. Un clic lo corrige; no bloquea el envío. */
export function EmailSuggestion({ email, onAccept }: { email: string; onAccept: (email: string) => void }) {
  const suggestion = suggestEmail(email);
  if (!suggestion) return null;
  return (
    <p role="status" className="mt-1.5 text-xs text-accent-ink">
      ¿Quisiste decir{" "}
      <button
        type="button"
        onClick={() => onAccept(suggestion)}
        className="font-semibold text-primary underline underline-offset-2 hover:text-primary-deep"
      >
        {suggestion}
      </button>
      ?
    </p>
  );
}
