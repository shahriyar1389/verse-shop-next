export function start(c) {
  const x = c.getContext("2d");
  // phones set to reduce motion get a calmer, slower version
  const speed = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.6 : 1;
  const dots = Array.from({ length: innerWidth >= 640 ? 190 : (navigator.hardwareConcurrency ?? 8) <= 4 ? 60 : 100 }, (_, i) => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + 0.8,
    vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.72) * 26, // pixels per second
    p: Math.random() * 6.28, s: 0.6 + Math.random() * 1.4, color: i % 3 ? "#b266ff" : "#ffcc70", halo: i % 7 === 0,
  }));
  const size = () => { c.width = innerWidth; c.height = innerHeight; };
  size(); addEventListener("resize", size);
  let id = 0, last = 0;
  const draw = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000) * speed; last = t;
    x.clearRect(0, 0, c.width, c.height);
    for (const d of dots) {
      d.x = (d.x + ((d.vx + Math.sin(t / 1800 + d.p) * 10) * dt) / c.width + 1) % 1;
      d.y = (d.y + (d.vy * dt) / c.height + 1) % 1;
      const a = 0.35 + 0.65 * Math.abs(Math.sin((t / 1600) * d.s + d.p));
      x.fillStyle = d.color;
      for (const [k, o] of d.halo ? [[3.5, 0.18], [1.2, 1]] : [[1, 1]]) {
        x.globalAlpha = a * o; x.beginPath(); x.arc(d.x * c.width, d.y * c.height, d.r * k, 0, 6.28); x.fill();
      }
    }
    document.querySelector(".sky")?.style.setProperty("--s", Math.min(scrollY * 0.025, 45) + "px");
    // corner light: slow waves, eased every frame so it never jumps
    const ease = 1 - Math.exp(-dt * 3);
    document.querySelectorAll(".glow").forEach((el, n) => {
      el.light ??= [0.4, 0.4, 0.4, 0.4];
      ["--a", "--b", "--c", "--d"].forEach((v, k) => {
        const w = Math.sin(scrollY * [0.0031, 0.0043, 0.0023, 0.0037][k] + [0, 2.1, 4.3, 1.2][k] + n * 1.7 + (t / 1000) * [1.15, 0.63, 0.88, 0.55][k]);
        el.light[k] += (0.35 + 0.65 * (0.5 + 0.5 * w) ** 2 - el.light[k]) * ease;
        el.style.setProperty(v, el.light[k].toFixed(3));
      });
    });
    id = requestAnimationFrame(draw);
  };
  id = requestAnimationFrame(draw);
  return () => { cancelAnimationFrame(id); removeEventListener("resize", size); };
}
