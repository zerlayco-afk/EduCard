/** Night skyline of Baku (TV Tower, Flame Towers, waterfront) drawn in SVG. Decorative only. */
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const flame = (x: number, base: number, w: number, h: number, lean = 0) =>
  `M${x} ${base} C${x - 2} ${base - h * 0.45} ${x + w * 0.05 + lean * 0.3} ${base - h * 0.8} ${x + w * 0.55 + lean} ${base - h}
   C${x + w * 0.82 + lean * 0.4} ${base - h * 0.78} ${x + w + 3} ${base - h * 0.42} ${x + w} ${base} Z`;

export function BakuSkyline({ className = "" }: { className?: string }) {
  const r = rng(7);
  const buildings: { x: number; w: number; h: number }[] = [];
  for (let x = 0; x < 1000; ) {
    const w = 14 + r() * 34;
    const nearFlames = x > 640 && x < 930;
    buildings.push({ x, w, h: (nearFlames ? 18 : 22) + r() * (x < 400 ? 34 : 48) });
    x += w + r() * 4;
  }
  const lights = buildings.flatMap((b) => Array.from({ length: Math.floor(b.w * b.h / 260) }, () => ({ x: b.x + 2 + r() * (b.w - 4), y: 392 - 2 - r() * (b.h - 4), o: 0.35 + r() * 0.65 })));
  const towers = [
    { x: 715, w: 62, h: 250, lean: -6 },
    { x: 790, w: 68, h: 300, lean: 4 },
    { x: 868, w: 58, h: 225, lean: 8 },
  ];
  return (
    <svg viewBox="0 0 1000 520" preserveAspectRatio="xMaxYMax slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="bk-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0e2140" />
          <stop offset="1" stopColor="#030b18" />
        </linearGradient>
        <linearGradient id="bk-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8b65c" stopOpacity="0" />
          <stop offset="1" stopColor="#e8b65c" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="bk-tower" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0b1a33" />
          <stop offset="1" stopColor="#142c52" />
        </linearGradient>
        <pattern id="bk-stripes" width="8" height="7" patternUnits="userSpaceOnUse">
          <rect width="8" height="2.2" y="2.5" fill="#f9e1ad" opacity="0.85" />
        </pattern>
        {towers.map((t, i) => (
          <clipPath id={`bk-clip-${i}`} key={i}>
            <path d={flame(t.x, 392, t.w, t.h, t.lean)} />
          </clipPath>
        ))}
        <filter id="bk-blur"><feGaussianBlur stdDeviation="2.2" /></filter>
        <filter id="bk-soft"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>

      {/* horizon glow */}
      <rect x="0" y="250" width="1000" height="150" fill="url(#bk-glow)" />
      <ellipse cx="810" cy="380" rx="190" ry="70" fill="#e8b65c" opacity="0.10" filter="url(#bk-soft)" />

      {/* hills */}
      <path d="M0 372 C120 352 210 330 300 342 C420 356 520 336 640 330 C720 326 800 318 1000 330 L1000 400 L0 400 Z" fill="#081830" />

      {/* TV tower */}
      <g>
        <rect x="196" y="150" width="6" height="200" fill="#10254a" />
        <path d="M188 350 L199 160 L210 350 Z" fill="#0f2346" />
        <rect x="186" y="196" width="26" height="16" rx="4" fill="#14305a" />
        <rect x="188" y="200" width="22" height="2.5" fill="#f5d18a" opacity="0.9" />
        <rect x="188" y="206" width="22" height="2" fill="#f5d18a" opacity="0.6" />
        <rect x="198" y="80" width="2" height="72" fill="#1a3866" />
        <circle cx="199" cy="80" r="2.4" fill="#ff8f6b" />
        <path d="M199 160 L199 345" stroke="#f5d18a" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="2 6" />
      </g>

      {/* Flame Towers */}
      {towers.map((t, i) => (
        <g key={i}>
          <path d={flame(t.x, 392, t.w, t.h, t.lean)} fill="url(#bk-tower)" />
          <g clipPath={`url(#bk-clip-${i})`}>
            <rect x={t.x - 10} y={392 - t.h} width={t.w + 20} height={t.h} fill="url(#bk-stripes)" opacity="0.75" />
            <rect x={t.x + t.w * 0.55} y={392 - t.h} width={t.w} height={t.h} fill="#071426" opacity="0.35" />
          </g>
        </g>
      ))}

      {/* city */}
      {buildings.map((b, i) => (
        <rect key={i} x={b.x} y={392 - b.h} width={b.w} height={b.h} fill={i % 3 ? "#0a1a31" : "#0c1f3a"} />
      ))}
      {lights.map((l, i) => (
        <rect key={i} x={l.x} y={l.y} width="1.6" height="1.6" fill="#f7d48f" opacity={l.o} />
      ))}

      {/* water + reflections */}
      <rect x="0" y="392" width="1000" height="128" fill="url(#bk-water)" />
      <g filter="url(#bk-blur)" opacity="0.55">
        {towers.map((t, i) => (
          <rect key={i} x={t.x + t.w * 0.25} y="396" width={t.w * 0.5} height={t.h * 0.35} fill="#e8b65c" opacity="0.28" />
        ))}
        {lights.filter((_, i) => i % 9 === 0).map((l, i) => (
          <rect key={i} x={l.x} y={396 + (i % 5) * 4} width="2" height={10 + (i % 7) * 5} fill="#f5d18a" opacity={l.o * 0.5} />
        ))}
      </g>
      <rect x="0" y="392" width="1000" height="1.2" fill="#f5d18a" opacity="0.25" />
    </svg>
  );
}
