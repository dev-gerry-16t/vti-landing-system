import type { Metadata } from "next";

import { CartPage } from "@/components/cart/CartPage";

export const metadata: Metadata = {
  title: "Mi carrito | VALMARTI · Soluciones Químicas",
  description: "Revisa tus productos y solicita tu cotización.",
  robots: { index: false, follow: false },
};

export default function CarritoPage() {
  return <CartPage />;
}
