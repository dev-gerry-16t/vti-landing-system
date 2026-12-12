import type { SVGProps } from "react";

// Isotipo VALMARTI (esfera de puntos). Geometría tomada del SVG oficial: [cx, cy, rx, ry, rotación].
// El color se hereda con currentColor: usar solo naranja de marca o blanco.
const ELLIPSES: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [258.09, 304.47, 7.61, 14.25, 90.1],
  [309.0, 292.5, 5.17, 11.6, 55.6],
  [204.24, 292.06, 5.31, 11.79, 124.4],
  [287.7, 279.71, 12.7, 18.48, 51.3],
  [225.48, 279.21, 12.69, 18.65, 128.0],
  [332.17, 268.69, 5.32, 11.56, 38.3],
  [181.06, 268.43, 5.26, 11.53, 141.7],
  [319.53, 248.3, 12.61, 18.53, 34.6],
  [257.58, 252.58, 21.89, 22.02, 143.1],
  [193.65, 247.82, 12.63, 18.62, 144.8],
  [344.63, 215.59, 7.45, 14.82, 179.7],
  [168.56, 215.34, 7.5, 14.78, 179.8],
  [292.11, 216.28, 21.02, 21.75, 89.8],
  [221.18, 215.88, 21.1, 21.75, 92.4],
  [320.93, 184.57, 12.66, 18.56, 140.6],
  [192.19, 184.1, 12.64, 18.5, 40.4],
  [256.04, 180.34, 21.89, 22.15, 95.1],
  [333.01, 162.92, 5.29, 11.83, 143.8],
  [180.13, 162.55, 5.26, 11.61, 36.6],
  [288.38, 153.86, 12.65, 18.52, 122.8],
  [224.83, 153.6, 12.68, 18.62, 57.6],
  [308.23, 140.57, 5.24, 11.78, 127.3],
  [204.9, 140.1, 5.31, 11.78, 53.9],
  [254.85, 128.63, 7.54, 14.25, 89.7],
];

export function Isotipo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="155 115 203 203" fill="currentColor" aria-hidden="true" {...props}>
      {ELLIPSES.map(([cx, cy, rx, ry, rot]) => (
        <ellipse
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          transform={`rotate(${rot} ${cx} ${cy})`}
        />
      ))}
    </svg>
  );
}
