import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    /**
     * Productos publicados del catálogo: 1 hora y se renueva en segundo plano (spec 006 y 008).
     * Un cambio en el backoffice la borra al momento: la base avisa a /api/revalidar (spec 052 de la base).
     */
    catalogo: {
      stale: 300,
      revalidate: 3600,
      expire: 86400,
    },
    /** Reseñas de Google Maps de la sucursal: se vuelven a pedir cada 6 horas (spec 029). */
    resenas: {
      stale: 300,
      revalidate: 21600,
      expire: 86400,
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
