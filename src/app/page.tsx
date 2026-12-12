import type { Metadata } from "next";

import { ContactForm, FinalCta } from "@/components/landing/Contact";
import { Hero, Stats } from "@/components/landing/Hero";
import { Aromas, Products } from "@/components/landing/Products";
import {
  Coverage,
  Faq,
  HowToBuy,
  Industries,
  Testimonials,
  WhyUs,
  Wholesale,
} from "@/components/landing/Sections";
import { site } from "@/config/site";

const title = "VALMARTI | Materia prima para productos de limpieza e higiene";
const description =
  "Esencias, colorantes, polímeros y químicos para fabricar detergentes, suavizantes y multiusos. Menudeo y mayoreo con envíos a todo México. Cotiza por WhatsApp.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "es_MX",
  },
  twitter: { card: "summary_large_image" },
};

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "VALMARTI · Soluciones Químicas",
    description,
    url: site.websiteUrl,
    telephone: "+525580992777",
    areaServed: { "@type": "Country", name: "México" },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: `+${site.whatsappNumber}`,
        availableLanguage: "es",
        areaServed: "MX",
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a
        href="#productos"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Saltar al catálogo
      </a>
      <main>
        <Hero />
        <Stats />
        <Products />
        <Aromas />
        <Wholesale />
        <Industries />
        <WhyUs />
        <HowToBuy />
        <Coverage />
        <Testimonials />
        <Faq />
        <FinalCta />
        <ContactForm />
      </main>
    </>
  );
}
