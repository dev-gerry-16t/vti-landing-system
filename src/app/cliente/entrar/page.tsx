import type { Metadata } from "next";
import { Suspense } from "react";

import { SignIn } from "@/components/account/SignIn";

export const metadata: Metadata = {
  title: "Entrar | VALMARTI · Soluciones Químicas",
  description: "Entra a tu cuenta VALMARTI con Google o con un código a tu correo.",
  robots: { index: false, follow: false },
};

export default function EntrarPage() {
  return (
    <Suspense fallback={<main className="min-h-[calc(100vh-10rem)] bg-mist" />}>
      <SignIn />
    </Suspense>
  );
}
