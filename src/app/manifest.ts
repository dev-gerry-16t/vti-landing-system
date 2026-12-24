import type { MetadataRoute } from "next";

/** Íconos grandes para el acceso directo de Android y los mosaicos de Chrome (spec 013). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VALMARTI · Soluciones Químicas",
    short_name: "VALMARTI",
    description: "Materia prima para productos de limpieza, higiene y fragancia.",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#0f4c5c",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
