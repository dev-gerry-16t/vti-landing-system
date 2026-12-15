// Copiado de vti-backoffice-system/lib/quote-pdf-file.ts (spec 011): el PDF lleva el folio como título.
function utf16beHex(value: string): string {
  const units = [0xfeff, ...Array.from(value, (char) => char.charCodeAt(0))];
  return units.map((unit) => unit.toString(16).padStart(4, "0")).join("");
}

export function quotePdfFilename(folio: string): string {
  return `Cotización ${folio}.pdf`;
}

export function withQuoteTitle(source: ArrayBuffer, folio: string): Uint8Array {
  const original = new Uint8Array(source);
  const text = new TextDecoder("latin1").decode(original);
  const starts = [...text.matchAll(/startxref\s+(\d+)/g)];
  const startxref = Number(starts.at(-1)?.[1]);
  const trailerAt = text.lastIndexOf("trailer");
  const trailer = trailerAt >= 0 ? text.slice(trailerAt) : "";
  const root = trailer.match(/\/Root\s+(\d+\s+\d+\s+R)/)?.[1];
  const size = Number(trailer.match(/\/Size\s+(\d+)/)?.[1]);
  if (!startxref || !root || !size) return original;

  const title = `Cotización ${folio}`;
  const object = `${size} 0 obj\n<< /Title <${utf16beHex(title)}> >>\nendobj\n`;
  const objectBytes = new TextEncoder().encode(object);
  const offset = String(original.length).padStart(10, "0");
  const xref =
    `xref\n${size} 1\n${offset} 00000 n \n` +
    `trailer\n<< /Size ${size + 1} /Root ${root} /Info ${size} 0 R /Prev ${startxref} >>\n` +
    `startxref\n${original.length + objectBytes.length}\n%%EOF\n`;
  const xrefBytes = new TextEncoder().encode(xref);
  const next = new Uint8Array(original.length + objectBytes.length + xrefBytes.length);
  next.set(original, 0);
  next.set(objectBytes, original.length);
  next.set(xrefBytes, original.length + objectBytes.length);
  return next;
}
