import { ComingSoon } from "@/components/client/ClientChrome";
import { comingSoon } from "@/data/client";

export default function Page() {
  return <ComingSoon {...comingSoon.facturas} />;
}
