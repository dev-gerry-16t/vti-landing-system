import Link from "next/link";
import { ArrowLeft, PackageX } from "lucide-react";
import { Suspense } from "react";

import { actionClass, PanelSkeleton } from "@/components/client/ClientChrome";
import { OrderDetail } from "@/components/client/OrderDetail";
import { loadOrder } from "@/lib/client-data";
import { cn } from "@/lib/utils";

type PageProps = { params: Promise<{ folio: string }> };

/** Detalle de un pedido de la cuenta (spec 020). */
export default function ClientOrderPage({ params }: PageProps) {
  return (
    <>
      <Link href="/cliente/pedidos" className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Mis pedidos
      </Link>
      <Suspense fallback={<PanelSkeleton />}>
        <OrderView params={params} />
      </Suspense>
    </>
  );
}

async function OrderView({ params }: PageProps) {
  const { folio: rawFolio } = await params;
  const folio = decodeURIComponent(rawFolio);
  const order = await loadOrder(folio);

  if (order === undefined) {
    return (
      <p role="alert" className="rounded-xl border border-border bg-background p-6 text-sm text-muted-foreground">
        No pudimos cargar tu pedido. Recarga la página en un momento.
      </p>
    );
  }

  if (order === null) {
    return (
      <section className="flex flex-col items-center rounded-xl border border-border bg-background px-6 py-14 text-center">
        <PackageX className="size-8 text-primary" aria-hidden="true" />
        <h1 className="mt-4 font-display text-lg font-semibold text-primary">No encontramos ese pedido</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Revisa que entraste con el correo que usaste al pagar. Si el pedido es tuyo y no aparece, escríbenos.
        </p>
        <Link href="/cliente/pedidos" className={cn(actionClass, "mt-6")}>
          Ver mis pedidos
        </Link>
      </section>
    );
  }

  return <OrderDetail order={order} />;
}
