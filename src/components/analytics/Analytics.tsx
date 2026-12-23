import Script from "next/script";

import { site } from "@/config/site";

import { WhatsAppClicks } from "./WhatsAppClicks";

/**
 * Google Analytics 4 (spec 012). El arranque corre antes de hidratar, para que los eventos de la
 * primera página (por ejemplo `view_item` al entrar directo a una ficha) ya encuentren `gtag`.
 * Solo en compilación de producción: `next dev` no manda nada.
 */
export function Analytics() {
  const id = site.analytics.gaId;
  if (process.env.NODE_ENV !== "production" || !id) return null;
  return (
    <>
      <Script id="ga-init" strategy="beforeInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
      <Script id="ga" src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <WhatsAppClicks />
    </>
  );
}
