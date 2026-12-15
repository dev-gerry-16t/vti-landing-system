import { Suspense } from "react";

import { SignOutButton } from "@/components/account/SignOutButton";
import { AccountForm } from "@/components/client/AccountForm";
import { PanelSkeleton, SectionTitle } from "@/components/client/ClientChrome";
import { loadAccount } from "@/lib/client-data";
import { initials } from "@/lib/client-panel";

async function AccountSection() {
  const account = await loadAccount();
  if (!account) return null;
  return (
    <section className="max-w-3xl rounded-xl border border-border bg-background p-6 sm:p-8">
      <div className="mb-7 flex flex-wrap items-center gap-4 border-b border-border pb-6">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary font-display text-lg text-primary-foreground">
          {initials(account.displayName)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display font-semibold text-primary">{account.displayName}</h2>
          <p className="mt-1 truncate text-xs text-muted-foreground">{account.email}</p>
        </div>
        <SignOutButton />
      </div>
      <AccountForm customer={account.customer} />
      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
        Usamos estos datos para tus cotizaciones y para contactarte. Los datos fiscales se pedirán cuando puedas facturar
        desde aquí.
      </p>
    </section>
  );
}

export default function ClientAccountPage() {
  return (
    <>
      <SectionTitle title="Mi cuenta" description="Tu información de contacto. Entras con Google o con un código a tu correo, sin contraseña." />
      <Suspense fallback={<PanelSkeleton />}>
        <AccountSection />
      </Suspense>
    </>
  );
}
