import { ArrowUpRight } from "lucide-react";

import { site } from "@/config/site";
import { getGoogleReviews } from "@/lib/google-reviews-data";
import { ratingSummary, type GoogleReviews } from "@/lib/google-reviews";

import { Container, Cta, Reveal } from "./primitives";
import { ReviewCards, Stars } from "./ReviewCards";

function Section({ data }: { data: GoogleReviews | null }) {
  return (
    <section aria-labelledby="testimonios-titulo" className="py-20 lg:py-28">
      <Container>
        <Reveal>
          <h2
            id="testimonios-titulo"
            className="text-[28px] leading-tight font-bold tracking-tight text-primary md:text-[40px]"
          >
            Lo que dicen nuestros clientes.
          </h2>
          {data && (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-muted-foreground">
              <Stars rating={data.rating} />
              <span className="font-display font-semibold text-primary">{ratingSummary(data)}</span>
            </p>
          )}
        </Reveal>
        {data && data.reviews.length > 0 && <ReviewCards reviews={data.reviews} />}
        <Reveal className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Cta href={data?.mapsUrl ?? site.branch.mapsUrl} variant="outline">
            Ver todas en Google Maps
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Cta>
          <p className="text-sm text-muted-foreground">Reseñas de Google</p>
        </Reveal>
      </Container>
    </section>
  );
}

/** Título y enlace a Google Maps mientras llegan las reseñas, o si Google no responde. */
export function TestimonialsShell() {
  return <Section data={null} />;
}

/** «Lo que dicen nuestros clientes»: reseñas reales de la ficha de Google Maps (spec 029). */
export async function Testimonials() {
  return <Section data={await getGoogleReviews()} />;
}
