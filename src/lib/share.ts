import type { Metadata } from "next";

export const shareLogoPath = "/brand/valmarti-og.png";

const logoImage = {
  url: shareLogoPath,
  width: 1200,
  height: 630,
  alt: "VALMARTI Soluciones Químicas",
  type: "image/png",
};

export function shareImage(productImage?: string, alt = "Producto VALMARTI") {
  const image = productImage?.trim();
  if (!image) return logoImage;
  return { url: image, alt };
}

export function shareMetadata({
  title,
  description,
  url,
  image,
  alt,
}: {
  title: string;
  description: string;
  url?: string;
  image?: string;
  alt?: string;
}): Pick<Metadata, "openGraph" | "twitter"> {
  const preview = shareImage(image, alt);
  return {
    openGraph: {
      title,
      description,
      ...(url ? { url } : {}),
      type: "website",
      locale: "es_MX",
      siteName: "VALMARTI",
      images: [preview],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [preview.url],
    },
  };
}
