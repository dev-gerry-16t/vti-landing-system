"use client";

import { FlaskConical } from "lucide-react";
import { useState } from "react";

import { SkuImage } from "@/components/catalog/SkuImage";
import { cn } from "@/lib/utils";

/** Miniatura del SKU (200 px, spec 014). Sin foto o si no carga, el ícono del matraz. */
export function SkuThumb({ src, className }: { src?: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <span
      className={cn(
        "flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white",
        className,
      )}
    >
      {src && !broken ? (
        <SkuImage key={src} src={src} size="chica" className="size-full object-contain" onBroken={() => setBroken(true)} />
      ) : (
        <FlaskConical className="size-5 text-primary/50" strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}
