"use client";

import { useState } from "react";
import { Droplets, FlaskConical, Package } from "lucide-react";
import { Isotipo } from "@/components/brand/Isotipo";
import { pigmentClasses } from "@/data/catalog";
import { pigmentKey, type Product } from "@/lib/catalog";
import { cn } from "@/lib/utils";

import { SkuImage } from "./SkuImage";

export function ProductVisual({
  product,
  small = false,
  imagen = product.imagen,
}: {
  product: Product;
  small?: boolean;
  imagen?: string;
}) {
  const [broken, setBroken] = useState(false);
  const [seen, setSeen] = useState(imagen);
  if (seen !== imagen) {
    setSeen(imagen);
    setBroken(false);
  }
  if (imagen && !broken) {
    return (
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-2xl bg-white",
          small ? "size-12 shrink-0" : "aspect-square w-full",
        )}
      >
        <SkuImage
          key={imagen}
          src={imagen}
          size={small ? "chica" : "grande"}
          className="size-full object-contain"
          onBroken={() => setBroken(true)}
        />
      </div>
    );
  }

  const Icon =
    product.linea === "Envases" ? Package : product.linea === "Materia prima" ? FlaskConical : Droplets;
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-2xl",
        product.linea === "Esencias" ? "bg-soft-orange" : "bg-mist",
        small ? "size-12 shrink-0" : "aspect-square w-full",
      )}
    >
      <Isotipo
        className={cn(
          "absolute text-accent opacity-[0.12]",
          small ? "size-14 -right-4" : "size-[90%] -right-[30%] -bottom-[25%]",
        )}
      />
      {product.linea === "Colorantes" ? (
        <span
          className={cn(
            "rounded-full border-[6px] border-background/70",
            small ? "size-9" : "size-[42%] border-[12px]",
            pigmentClasses[pigmentKey(product.nombre)] ?? "bg-accent",
          )}
        />
      ) : (
        <span
          className={cn(
            "relative flex items-center justify-center rounded-full border border-primary/10 bg-background/65 text-primary",
            small ? "size-9" : "size-[44%]",
          )}
        >
          <Icon className={small ? "size-5" : "size-[48%]"} strokeWidth={1} />
        </span>
      )}
      {!small && (
        <span className="absolute bottom-3 left-4 font-display text-[9px] font-semibold uppercase tracking-[0.2em] text-primary/70">
          VALMARTI · {product.linea}
        </span>
      )}
    </div>
  );
}
