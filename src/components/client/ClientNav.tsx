"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart } from "lucide-react";

import { SignOutButton } from "@/components/account/SignOutButton";
import { clientNavigation } from "@/data/client";
import { useCart } from "@/lib/cart-store";
import { cn } from "@/lib/utils";

const itemClass = "flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors";

/** Menú del panel. En móvil se desliza en horizontal; en escritorio es la barra lateral. */
export function ClientNav() {
  const pathname = usePathname();
  const items = useCart();
  return (
    <nav aria-label="Panel de cliente" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
      {clientNavigation.map(({ href, label, icon: Icon, soon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(itemClass, active ? "bg-primary font-semibold text-primary-foreground" : "text-primary hover:bg-background")}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
            {soon && (
              <span
                className={cn(
                  "ml-auto hidden rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide lg:inline",
                  active ? "bg-primary-foreground/15 text-primary-foreground" : "bg-mist text-muted-foreground",
                )}
              >
                Pronto
              </span>
            )}
          </Link>
        );
      })}
      <Link href="/carrito" className={cn(itemClass, "text-primary hover:bg-background")}>
        <ShoppingCart className="size-4" aria-hidden="true" />
        Mi carrito
        {items && items.length > 0 && (
          <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-primary-deep">{items.length}</span>
        )}
      </Link>
      <SignOutButton variant="nav" className="text-muted-foreground lg:mt-2" />
    </nav>
  );
}
