import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Spec 008: la base avisa que cambió el catálogo con `Authorization: Bearer <REVALIDATE_SECRET>`.
 * Sin secreto configurado, o con uno corto, nadie pasa.
 */
export const MIN_SECRET_LENGTH = 32;

function digest(text: string) {
  return createHash("sha256").update(text).digest();
}

export function isRevalidateAuthorized(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || secret.length < MIN_SECRET_LENGTH || !authorization) return false;
  const match = /^Bearer (.+)$/.exec(authorization.trim());
  if (!match) return false;
  // Comparar los hashes: mismo largo siempre, sin filtrar el largo del secreto.
  return timingSafeEqual(digest(match[1]), digest(secret));
}
