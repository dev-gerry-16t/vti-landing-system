"use client";

import { Star } from "lucide-react";

import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { GoogleReview } from "@/lib/google-reviews";
import { cn } from "@/lib/utils";

import { Reveal } from "./primitives";

/** Hasta este número van en cuadrícula; con más, en carrusel. */
const GRID_MAX = 3;
/** Texto más largo que esto se corta a 6 líneas y ofrece «Leer más» en Google. */
const LONG_TEXT = 280;

export function Stars({ rating, className }: { rating: number; className?: string }) {
  const full = Math.round(rating);
  return (
    <span role="img" aria-label={`${rating.toFixed(1)} de 5 estrellas`} className={cn("inline-flex gap-0.5", className)}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={cn("size-4", i < full ? "fill-accent text-accent" : "text-input")}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function Avatar({ review }: { review: GoogleReview }) {
  if (review.authorPhoto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- foto de Google, sin abrir dominios en next/image
      <img
        src={review.authorPhoto}
        alt=""
        width={40}
        height={40}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="size-10 shrink-0 rounded-full bg-mist object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mist font-display font-semibold text-primary"
    >
      {review.author.charAt(0).toUpperCase()}
    </span>
  );
}

function ReviewCard({ review }: { review: GoogleReview }) {
  const long = review.text.length > LONG_TEXT;
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-input bg-background p-7">
      <Stars rating={review.rating} />
      <blockquote className={cn("mt-4 flex-1 text-base whitespace-pre-line text-muted-foreground", long && "line-clamp-6")}>
        {review.text}
      </blockquote>
      {long && review.url && (
        <a
          href={review.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 self-start font-display text-sm font-semibold text-primary underline underline-offset-4"
        >
          Leer más
        </a>
      )}
      <figcaption className="mt-6 flex items-center gap-3">
        <Avatar review={review} />
        <span className="min-w-0">
          {review.authorUrl ? (
            <a
              href={review.authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate font-display text-base font-semibold text-primary hover:underline"
            >
              {review.author}
            </a>
          ) : (
            <span className="block truncate font-display text-base font-semibold text-primary">{review.author}</span>
          )}
          {review.when && <span className="block text-sm text-muted-foreground">{review.when}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

export function ReviewCards({ reviews }: { reviews: GoogleReview[] }) {
  if (reviews.length <= GRID_MAX) {
    return (
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {reviews.map((review, i) => (
          <Reveal key={`${review.author}-${i}`} delay={i * 0.08}>
            <ReviewCard review={review} />
          </Reveal>
        ))}
      </div>
    );
  }
  return (
    <Carousel opts={{ align: "start" }} aria-label="Reseñas de Google" className="mt-12">
      <div className="flex justify-end gap-2">
        <CarouselPrevious
          aria-label="Reseñas anteriores"
          className="static size-11 translate-y-0 rounded-full border-input bg-background text-primary"
        />
        <CarouselNext
          aria-label="Más reseñas"
          className="static size-11 translate-y-0 rounded-full border-input bg-background text-primary"
        />
      </div>
      <CarouselContent className="-ml-5 pt-6 pb-2">
        {reviews.map((review, i) => (
          <CarouselItem key={`${review.author}-${i}`} className="basis-[88%] pl-5 sm:basis-1/2 lg:basis-1/3">
            <ReviewCard review={review} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
