import type { Metadata } from "next";
import { Suspense } from "react";
import { Montserrat, Open_Sans } from "next/font/google";

import { AnnouncementBar, Navbar, NavbarFallback } from "@/components/landing/Header";
import { Footer, WhatsAppFab } from "@/components/landing/Footer";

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
  title: "VALMARTI · Soluciones Químicas",
  description:
    "Materia prima para productos de limpieza, higiene y fragancia. Menudeo y mayoreo con envíos a todo México.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${montserrat.variable} ${openSans.variable}`}>
      <body className="min-h-full">
        <AnnouncementBar />
        <Suspense fallback={<NavbarFallback />}>
          <Navbar />
        </Suspense>
        {children}
        <Footer />
        <WhatsAppFab />
      </body>
    </html>
  );
}
