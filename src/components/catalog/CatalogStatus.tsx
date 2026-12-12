import { Isotipo } from "@/components/brand/Isotipo";

export function CatalogStatus({ title, text }: { title: string; text: string }) {
  return (
    <main className="mx-auto flex min-h-96 max-w-xl flex-col items-center justify-center px-5 py-20 text-center">
      <Isotipo className="size-16 text-accent" />
      <h1 className="mt-6 text-2xl font-semibold text-primary">{title}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{text}</p>
    </main>
  );
}
