import type { Metadata } from "next";

import { Container } from "@/components/landing/primitives";
import { privacySections, privacyUpdated } from "@/data/privacy";
import { shareMetadata } from "@/lib/share";

const title = "Aviso de privacidad | VALMARTI · Soluciones Químicas";
const description = "Cómo VALMARTI recaba, usa y protege tus datos personales, y cómo ejercer tus derechos ARCO.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/aviso-de-privacidad" },
  ...shareMetadata({ title, description, url: "/aviso-de-privacidad" }),
};

export default function PrivacyPage() {
  return (
    <main className="py-16 lg:py-24">
      <Container className="max-w-3xl">
        <p className="font-display text-xs font-semibold uppercase tracking-widest text-accent-ink">Legal</p>
        <h1 className="mt-3 text-[32px] leading-tight font-bold tracking-tight text-primary md:text-[44px]">
          Aviso de privacidad
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">Última actualización: {privacyUpdated}</p>

        <nav aria-label="Contenido del aviso" className="mt-10 rounded-2xl bg-mist p-6">
          <p className="font-display text-sm font-semibold text-primary">Contenido</p>
          <ol className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {privacySections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-foreground underline-offset-4 hover:text-primary hover:underline">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-12">
          {privacySections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-titulo`}>
              <h2 id={`${section.id}-titulo`} className="text-xl font-bold tracking-tight text-primary md:text-2xl">
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-foreground">
                {section.blocks.map((block, i) =>
                  "p" in block ? (
                    <p key={i}>{block.p}</p>
                  ) : (
                    <ul key={i} className="list-disc space-y-2 pl-5 marker:text-accent">
                      {block.list.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </main>
  );
}
