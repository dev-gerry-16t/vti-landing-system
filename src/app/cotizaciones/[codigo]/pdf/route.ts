import { NextResponse } from "next/server";

import { loadPublicQuote } from "@/lib/public-quote";
import { quotePdfFilename, withQuoteTitle } from "@/lib/quote-pdf-file";
import { downloadQuotePdf, swsConfig } from "@/lib/sws";

type RouteContext = { params: Promise<{ codigo: string }> };

const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

function plain(message: string, status: number) {
  return new NextResponse(message, {
    status,
    headers: { ...privateHeaders, "Content-Type": "text/plain; charset=utf-8" },
  });
}

/** PDF de la cotización pública (spec 005). Vuelve a revisar el código y la vigencia. */
export async function GET(request: Request, context: RouteContext) {
  const { codigo } = await context.params;

  let quote;
  try {
    quote = await loadPublicQuote(codigo);
  } catch {
    return plain("No pudimos abrir su cotización. Intente de nuevo en un momento.", 502);
  }
  if (!quote) return plain("No encontramos esta cotización.", 404);
  if (quote.estado !== "VIGENTE") return plain("Esta cotización ya no está disponible.", 410);
  if (!quote.documentId) return plain("Su cotización todavía se está preparando.", 409);

  const config = swsConfig();
  if (!config) return plain("No pudimos abrir su cotización.", 500);

  try {
    const bytes = withQuoteTitle(await downloadQuotePdf(config, quote.documentId), quote.folio);
    const encoded = encodeURIComponent(quotePdfFilename(quote.folio));
    const download = new URL(request.url).searchParams.has("descargar");
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        ...privateHeaders,
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Cotizacion ${quote.folio}.pdf"; filename*=UTF-8''${encoded}`,
      },
    });
  } catch {
    return plain("No pudimos abrir su cotización. Intente de nuevo en un momento.", 502);
  }
}
