/** Reglas puras del acceso del cliente (spec 003). */

export const DEFAULT_NEXT = "/cliente";

/** Solo rutas internas: evita que un enlace mande al cliente a otro sitio después de entrar. */
export function safeNext(next: string | null | undefined): string {
  if (!next || typeof next !== "string") return DEFAULT_NEXT;
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return DEFAULT_NEXT;
  if (/[\u0000-\u001f]/.test(next)) return DEFAULT_NEXT;
  if (next.startsWith("/auth/") || next.startsWith("/cliente/entrar")) return DEFAULT_NEXT;
  return next.slice(0, 200);
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function normalizeEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  return EMAIL.test(email) && email.length <= 254 ? email : null;
}

/** El código de Auth tiene de 6 a 8 dígitos, según «Email OTP Length» del proyecto. */
export function normalizeCode(value: string): string | null {
  const code = value.replace(/\D/g, "");
  return code.length >= 6 && code.length <= 8 ? code : null;
}

type MaybeUser = {
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
} | null;

/** Primer nombre para el encabezado: el de Google o el de la cotización; si no hay, null. */
export function firstName(user: MaybeUser): string | null {
  const meta = user?.user_metadata ?? {};
  const raw = [meta.full_name, meta.name, meta.given_name].find(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );
  if (!raw) return null;
  const first = raw.trim().split(/\s+/)[0];
  return first.length > 14 ? `${first.slice(0, 13)}…` : first;
}
