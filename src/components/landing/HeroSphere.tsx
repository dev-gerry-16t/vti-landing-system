import { DotSphere } from "./DotSphere";

/** La esfera de puntos del hero con su fondo naranja suave. */
export function HeroSphere() {
  return (
    <>
      <div className="absolute inset-[12%] rounded-full bg-soft-orange" aria-hidden="true" />
      <DotSphere className="absolute inset-0 size-full text-accent" />
    </>
  );
}
