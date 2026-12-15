/**
 * Sugerencia para errores de dedo en el dominio del correo ("hotnail.com" → "hotmail.com").
 * Solo sugiere; nunca corrige ni bloquea el envío. Un correo mal escrito rebota y el proveedor
 * de correo lo bloquea después, así que el cliente nunca recibe su código ni su cotización.
 */

// Dominios comunes en México. Los que no se sugieren, pero son reales, están aquí para no "corregirlos".
const KNOWN_DOMAINS = [
  "gmail.com",
  "hotmail.com",
  "hotmail.es",
  "hotmail.com.mx",
  "outlook.com",
  "outlook.es",
  "outlook.com.mx",
  "live.com",
  "live.com.mx",
  "yahoo.com",
  "yahoo.com.mx",
  "yahoo.es",
  "icloud.com",
  "me.com",
  "msn.com",
  "prodigy.net.mx",
  "protonmail.com",
  "proton.me",
  "aol.com",
  "mail.com",
  "gmx.com",
  "ymail.com",
];

// Distancia de Damerau-Levenshtein (con letras cambiadas de lugar: "gmial" → "gmail").
function distance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d: number[][] = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/** Devuelve el correo corregido si el dominio parece un error de dedo de uno común; si no, null. */
export function suggestEmail(input: string): string | null {
  const email = input.trim().toLowerCase();
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (domain.length < 4 || KNOWN_DOMAINS.includes(domain)) return null;

  let best: string | null = null;
  let bestDistance = Infinity;
  for (const known of KNOWN_DOMAINS) {
    const value = distance(domain, known);
    if (value < bestDistance) {
      best = known;
      bestDistance = value;
    }
  }
  // Un cambio en dominios cortos, hasta dos en los largos: así un dominio de empresa no parece error.
  const allowed = domain.length <= 8 ? 1 : 2;
  return best && bestDistance > 0 && bestDistance <= allowed ? `${local}@${best}` : null;
}
