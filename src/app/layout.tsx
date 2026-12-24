import type { Metadata } from "next";
import { Suspense } from "react";
import { Montserrat, Open_Sans } from "next/font/google";

import { Analytics } from "@/components/analytics/Analytics";
import { AnnouncementBar, Navbar, NavbarFallback } from "@/components/landing/Header";
import { ChatAdvisor } from "@/components/landing/ChatAdvisor";
import { Footer, WhatsAppFab } from "@/components/landing/Footer";
import { site } from "@/config/site";
import { shareMetadata } from "@/lib/share";

import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  variable: "--font-open-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.websiteUrl),
  title: "VALMARTI · Soluciones Químicas",
  description:
    "Materia prima para productos de limpieza, higiene y fragancia. Menudeo y mayoreo con envíos a todo México.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/apple-icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  ...shareMetadata({
    title: "VALMARTI · Soluciones Químicas",
    description:
      "Materia prima para productos de limpieza, higiene y fragancia. Menudeo y mayoreo con envíos a todo México.",
  }),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" data-scroll-behavior="smooth" className={`${montserrat.variable} ${openSans.variable}`}>
      <body className="min-h-full">
        <AnnouncementBar />
        <Suspense fallback={<NavbarFallback />}>
          <Navbar />
        </Suspense>
        {children}
        <Footer />
        <WhatsAppFab />
        <ChatAdvisor />
        <Analytics />
      </body>
    </html>
  );
}
