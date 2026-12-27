"use client";

import { useState } from "react";

import { skuPhotoSources, type PhotoSize } from "@/lib/sku-photo";

/**
 * Foto del SKU en el tamaño que toca (spec 014). Si una versión no carga prueba la siguiente;
 * cuando ya no queda ninguna avisa con `onBroken` para que se muestre el ícono.
 * Usar con `key={src}` para empezar de nuevo cuando cambia la foto.
 */
export function SkuImage({
  src,
  size,
  className,
  onBroken,
}: {
  src: string;
  size: PhotoSize;
  className?: string;
  onBroken: () => void;
}) {
  const sources = skuPhotoSources(src, size);
  const [index, setIndex] = useState(0);
  const current = sources[index];
  if (!current) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt=""
      loading={size === "chica" ? "lazy" : undefined}
      className={className}
      onError={() => (index + 1 < sources.length ? setIndex(index + 1) : onBroken())}
    />
  );
}
