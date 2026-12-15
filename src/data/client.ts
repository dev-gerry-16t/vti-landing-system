import { CreditCard, FileText, LayoutDashboard, Package, Receipt, UserRound, type LucideIcon } from "lucide-react";

/** Menú del panel del cliente (spec 004). `soon` marca las secciones que aún no tienen datos. */
export const clientNavigation: { href: string; label: string; icon: LucideIcon; soon?: boolean }[] = [
  { href: "/cliente", label: "Resumen", icon: LayoutDashboard },
  { href: "/cliente/cotizaciones", label: "Mis cotizaciones", icon: FileText },
  { href: "/cliente/pedidos", label: "Mis pedidos", icon: Package, soon: true },
  { href: "/cliente/pagos", label: "Pagos", icon: CreditCard, soon: true },
  { href: "/cliente/facturas", label: "Facturas", icon: Receipt, soon: true },
  { href: "/cliente/cuenta", label: "Mi cuenta", icon: UserRound },
];

/** Textos de las secciones que llegan después. */
export const comingSoon = {
  pedidos: {
    title: "Mis pedidos",
    description: "Sigue cada pedido, desde la confirmación hasta la entrega.",
    icon: Package,
  },
  pagos: {
    title: "Pagos",
    description: "El historial de tus pagos y sus pedidos relacionados.",
    icon: CreditCard,
  },
  facturas: {
    title: "Facturas",
    description: "Tus facturas (CFDI) en PDF y XML, en un solo lugar.",
    icon: Receipt,
  },
} as const;
