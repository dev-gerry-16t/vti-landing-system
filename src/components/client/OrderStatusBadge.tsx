import type { OrderStatus } from "@/lib/client-orders";
import { cn } from "@/lib/utils";

/** Estado del pedido (spec 020), con el nombre que da la base. */
export function OrderStatusBadge({ status, name }: { status: OrderStatus; name: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold",
        status === "PREPARING" && "bg-soft-orange text-accent-ink",
        status === "SHIPPED" && "bg-primary/10 text-primary",
        status === "DELIVERED" && "bg-primary text-white",
        status === "CANCELLED" && "bg-mist text-muted-foreground",
      )}
    >
      {name}
    </span>
  );
}
