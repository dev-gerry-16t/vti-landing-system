"use client";

import { useEffect, useRef } from "react";

type Dot = { x: number; y: number; z: number; phase: number };
type Particle = { radius: number; angle: number; speed: number; size: number; tilt: number };

const DOT_COUNT = 64;
const PARTICLE_COUNT = 18;

function fibonacciSphere(count: number): Dot[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, phase: i * 1.7 };
  });
}

function makeParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    radius: 1.18 + ((i * 37) % 30) / 100,
    angle: (i / count) * Math.PI * 2 + ((i * 13) % 7) / 10,
    speed: (0.00006 + ((i * 17) % 9) / 100000) * (i % 2 === 0 ? 1 : -1),
    size: 2 + ((i * 7) % 5),
    tilt: 0.55 + ((i * 11) % 40) / 100,
  }));
}

/**
 * Esfera de puntos animada inspirada en el isotipo: los puntos giran despacio como
 * moléculas y se apartan levemente del cursor. El color se toma de `currentColor`.
 */
export function DotSphere({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dots = fibonacciSphere(DOT_COUNT);
    const particles = makeParticles(PARTICLE_COUNT);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const color = getComputedStyle(canvas).color;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, mx: -9999, my: -9999, active: false };
    let frame = 0;
    let visible = true;
    let size = 0;

    const resize = () => {
      size = canvas.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, size, size);
      const c = size / 2;
      const R = size * 0.34;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const ay = time * 0.00016 + pointer.x * 0.5;
      const ax = 0.32 + pointer.y * 0.35;
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      ctx.fillStyle = color;

      for (const p of particles) {
        const a = p.angle + time * p.speed;
        const px = c + Math.cos(a) * R * p.radius;
        const py = c + Math.sin(a) * R * p.radius * p.tilt;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const d of dots) {
        const x1 = d.x * cosY + d.z * sinY;
        const z1 = -d.x * sinY + d.z * cosY;
        const y2 = d.y * cosX - z1 * sinX;
        const z2 = d.y * sinX + z1 * cosX;
        if (z2 < 0.1) continue;
        let sx = c + x1 * R;
        let sy = c + y2 * R;
        if (pointer.active) {
          const dx = sx - pointer.mx;
          const dy = sy - pointer.my;
          const dist = Math.hypot(dx, dy) || 1;
          const reach = size * 0.28;
          if (dist < reach) {
            const force = (1 - dist / reach) * size * 0.035;
            sx += (dx / dist) * force;
            sy += (dy / dist) * force;
          }
        }
        const r = R * 0.16 * (1 + 0.06 * Math.sin(time * 0.0012 + d.phase));
        ctx.globalAlpha = Math.min(1, (z2 - 0.1) * 5);
        ctx.beginPath();
        ctx.ellipse(sx, sy, r * Math.max(z2, 0.3), r, Math.atan2(y2, x1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      if (visible) draw(time);
      frame = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.mx = e.clientX - rect.left;
      pointer.my = e.clientY - rect.top;
      pointer.active =
        pointer.mx > -40 &&
        pointer.my > -40 &&
        pointer.mx < rect.width + 40 &&
        pointer.my < rect.height + 40;
      pointer.tx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / window.innerWidth));
      pointer.ty = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / window.innerHeight));
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduce) draw(4000);
    });
    resizeObserver.observe(canvas);
    resize();

    if (reduce) {
      draw(4000);
      return () => resizeObserver.disconnect();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    visibility.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      resizeObserver.disconnect();
      visibility.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
