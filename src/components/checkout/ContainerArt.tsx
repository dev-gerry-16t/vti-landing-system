import type { ContainerKind } from "@/lib/checkout";

/** Dibujo sencillo del envase (spec 028). Colores de la marca: cuerpo claro, contorno y tapa en el azul petróleo. */
export function ContainerArt({ kind, className }: { kind: ContainerKind; className?: string }) {
  const body = "#E7EEF0";
  const line = "#9BAEB5";
  const dark = "#0F4C5C";
  return (
    <svg viewBox="0 0 80 100" className={className} aria-hidden="true">
      {kind === "porron" && (
        <>
          <path d="M16 30 Q16 20 26 20 H54 Q64 20 64 30 V88 Q64 94 58 94 H22 Q16 94 16 88 Z" fill={body} stroke={line} strokeWidth="1.5" />
          <rect x="22" y="11" width="16" height="10" rx="2" fill={dark} />
          <rect x="44" y="24" width="14" height="7" rx="3.5" fill="#fff" stroke={line} />
          {[46, 58, 70, 82].map((y) => (
            <path key={y} d={`M21 ${y} H59`} stroke="#C3D0D4" strokeWidth="2" strokeLinecap="round" />
          ))}
        </>
      )}
      {kind === "tambo" && (
        <>
          <rect x="16" y="14" width="48" height="78" rx="5" fill={dark} />
          <ellipse cx="40" cy="15" rx="24" ry="5" fill="#2B6B7B" />
          <ellipse cx="50" cy="14" rx="4" ry="1.6" fill="#0A3440" />
          {[36, 62].map((y) => (
            <path key={y} d={`M16 ${y} H64`} stroke="#2B6B7B" strokeWidth="3" />
          ))}
        </>
      )}
      {kind === "olla" && (
        <>
          <path d="M18 26 H62 L60 90 Q60 94 56 94 H24 Q20 94 20 90 Z" fill={body} stroke={line} strokeWidth="1.5" />
          <rect x="14" y="18" width="52" height="9" rx="3" fill={dark} />
          <path d="M12 34 Q8 40 12 46 M68 34 Q72 40 68 46" stroke={line} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      {kind === "cubeta" && (
        <>
          <path d="M18 30 H62 L58 90 Q58 94 54 94 H26 Q22 94 22 90 Z" fill={body} stroke={line} strokeWidth="1.5" />
          <rect x="15" y="23" width="50" height="8" rx="3" fill="#C3D0D4" stroke={line} />
          <path d="M18 30 Q40 2 62 30" stroke={line} strokeWidth="2" fill="none" />
          {[50, 66].map((y) => (
            <path key={y} d={`M24 ${y} H56`} stroke="#C3D0D4" strokeWidth="2" strokeLinecap="round" />
          ))}
        </>
      )}
      {kind === "envase" && (
        <>
          <rect x="18" y="24" width="44" height="70" rx="6" fill={body} stroke={line} strokeWidth="1.5" />
          <rect x="30" y="14" width="20" height="11" rx="2" fill={dark} />
        </>
      )}
    </svg>
  );
}
