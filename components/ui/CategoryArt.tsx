import Image from "next/image";
import { artFor, CATEGORY_PHOTOS } from "@/lib/categories";
import { CategoryIcon } from "./CategoryIcon";

/** Atmospheric artwork for a category (or a photo, when one is configured in lib/categories.ts). */
export function CategoryArt({ slug, icon, className = "", photo }: { slug: string; icon: string; className?: string; photo?: string | null }) {
  const art = artFor(slug);
  const src = photo ?? CATEGORY_PHOTOS[slug];
  if (src)
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={src} alt="" fill sizes="(max-width: 768px) 50vw, 300px" className="object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent" />
      </div>
    );
  // deterministic bokeh per slug
  let seed = [...slug].reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const dots = Array.from({ length: 9 }, () => ({ x: rand() * 100, y: rand() * 70, r: 6 + rand() * 22, o: 0.05 + rand() * 0.16 }));
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `radial-gradient(120% 90% at 50% 15%, ${art.from} 0%, ${art.to} 70%)` }}>
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        {dots.map((d, i) => (
          <circle key={i} cx={`${d.x}%`} cy={`${d.y}%`} r={d.r} fill={art.glow} opacity={d.o} />
        ))}
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative transition duration-700 group-hover:scale-110 group-hover:-rotate-3">
          <div className="absolute inset-0 rounded-full blur-2xl" style={{ background: art.glow, opacity: 0.35 }} />
          <CategoryIcon name={icon} className="relative size-16 text-gold-light drop-shadow-[0_6px_18px_rgba(232,182,92,0.45)]" />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-950/90 to-transparent" />
    </div>
  );
}
