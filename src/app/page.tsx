import type { Metadata } from "next";
import { Suspense } from "react";

import { ContactForm, FinalCta } from "@/components/landing/Contact";
import { Hero, Stats } from "@/components/landing/Hero";
import { HeroPicks } from "@/components/landing/HeroPicks";
import { HeroSphere } from "@/components/landing/HeroSphere";
import { Aromas, Products } from "@/components/landing/Products";
import { Testimonials, TestimonialsShell } from "@/components/landing/Testimonials";
import { WholesaleSkus } from "@/components/landing/WholesaleSkus";
import {
  Branch,
  Coverage,
  Faq,
  HowToBuy,
  Industries,
  WhyUs,
  Wholesale,
} from "@/components/landing/Sections";
import { site } from "@/config/site";
import { shareMetadata } from "@/lib/share";

const title = "VALMARTI | Materia prima para productos de limpieza e higiene";
const description =
  "Esencias, colorantes, polímeros y químicos para fabricar detergentes, suavizantes y multiusos. Menudeo y mayoreo con envíos a todo México. Cotiza por WhatsApp.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata({ title, description, url: "/" }),
};

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "VALMARTI · Soluciones Químicas",
    description,
    url: site.websiteUrl,
    telephone: site.phoneE164,
    email: site.email,
    areaServed: { "@type": "Country", name: "México" },
    sameAs: site.socials.map((social) => social.href),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.branch.street,
      addressLocality: site.branch.city,
      addressRegion: site.branch.state,
      postalCode: site.branch.postalCode,
      addressCountry: "MX",
    },
    openingHoursSpecification: site.branch.hours.flatMap((row) =>
      row.spans.map(([opens, closes]) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: row.schemaDays,
        opens,
        closes,
      })),
    ),
    location: {
      "@type": "Place",
      geo: { "@type": "GeoCoordinates", latitude: site.branch.lat, longitude: site.branch.lng },
      hasMap: site.branch.mapsUrl,
    },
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
        <Hero
          visual={
            <Suspense fallback={<HeroSphere />}>
              <HeroPicks />
            </Suspense>
          }
        />
        <Stats />
        <Products />
        <Aromas />
        <Wholesale
          skus={
            <Suspense fallback={null}>
              <WholesaleSkus />
            </Suspense>
          }
        />
        <Industries />
        <WhyUs />
        <HowToBuy />
        <Coverage />
        <Branch />
        <Suspense fallback={<TestimonialsShell />}>
          <Testimonials />
        </Suspense>
        <Faq />
        <FinalCta />
        <ContactForm />
      </main>
    </>
  );
}
