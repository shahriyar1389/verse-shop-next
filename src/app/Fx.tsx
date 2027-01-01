"use client";
import { useEffect, useRef } from "react";

export default function Fx() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = Array.from({ length: innerWidth < 640 ? 70 : 140 }, (_, i) => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + 0.4,
      vx: (Math.random() - 0.5) * 0.00018, vy: (Math.random() - 0.5) * 0.00025,
      p: Math.random() * 6.28, s: 0.4 + Math.random(), color: i % 3 ? "#a855f7" : "#f0c36a",
    }));
    const size = () => { c.width = innerWidth; c.height = innerHeight; };
    size(); addEventListener("resize", size);
    let id = 0, frame = 0;
    const draw = (t: number) => {
      x.clearRect(0, 0, c.width, c.height);
      for (const d of dots) {
        d.x = (d.x + d.vx + 1) % 1; d.y = (d.y + d.vy + 1) % 1;
        x.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin((t / 1400) * d.s + d.p));
        x.fillStyle = d.color;
        x.beginPath(); x.arc(d.x * c.width, d.y * c.height, d.r, 0, 6.28); x.fill();
      }
      if (frame++ % 4 === 0) document.querySelectorAll<HTMLElement>(".glow").forEach((el, n) => {
        ["--a", "--b", "--c", "--d"].forEach((v, k) => {
          const w = Math.sin(scrollY * [0.007, 0.011, 0.0053, 0.0089][k] + [0, 2.1, 4.3, 1.2][k] + n * 1.7 + (t / 4000) * [1, 0.6, 0.8, 0.45][k]);
          el.style.setProperty(v, (0.1 + 0.85 * Math.max(0, w) ** 2).toFixed(2));
        });
      });
      if (!still) id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(id); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40" />;
}
