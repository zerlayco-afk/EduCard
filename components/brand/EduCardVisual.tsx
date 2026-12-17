import { LogoMark, Wordmark } from "./Logo";
import { ContactlessIcon } from "./Icons";

type Props = {
  /** Tilted, floating 3D presentation for marketing; flat for the dashboard. */
  variant?: "hero" | "flat";
  holder?: string;
  number?: string;
  status?: string;
  className?: string;
};

/** The EduCard membership card, drawn in CSS/SVG so it stays crisp at any size. */
export function EduCardVisual({ variant = "hero", holder, number, status, className = "" }: Props) {
  const card = (
    <div
      className={`relative aspect-[1.586] w-full overflow-hidden rounded-[22px] border border-white/15 ${variant === "hero" ? "animate-float" : ""}`}
      style={{
        background: "radial-gradient(120% 140% at 15% 0%, #1d3660 0%, #0d1f3a 38%, #071426 70%, #040c1a 100%)",
        boxShadow: "0 50px 80px -30px rgb(0 0 0 / 0.85), 0 0 0 1px rgb(232 182 92 / 0.08), inset 0 1px 0 rgb(255 255 255 / 0.12)",
        transformStyle: "preserve-3d",
      }}
    >
      {/* fine texture */}
      <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: "repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 7px)" }} />
      {/* gold sweep */}
      <svg viewBox="0 0 400 252" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="edu-sweep" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#8a6327" />
            <stop offset="0.45" stopColor="#e8b65c" />
            <stop offset="0.7" stopColor="#f5d18a" />
            <stop offset="1" stopColor="#c99540" />
          </linearGradient>
          <linearGradient id="edu-sweep-fill" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#e8b65c" stopOpacity="0.0" />
            <stop offset="1" stopColor="#e8b65c" stopOpacity="0.22" />
          </linearGradient>
        </defs>
        <path d="M150 252 C 250 225, 330 170, 400 70 L400 252 Z" fill="url(#edu-sweep-fill)" />
        <path d="M120 252 C 235 222, 320 165, 400 58" fill="none" stroke="url(#edu-sweep)" strokeWidth="5" />
        <path d="M170 252 C 260 232, 340 185, 400 110" fill="none" stroke="url(#edu-sweep)" strokeWidth="1.4" opacity="0.7" />
      </svg>
      {/* moving sheen */}
      <div className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent motion-safe:animate-shine" />

      <div className="absolute inset-0 flex flex-col justify-between p-[7%]">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-[0.35em] text-[clamp(20px,7cqw,44px)]">
            <LogoMark className="h-[1.25em] w-auto" />
            <Wordmark className="text-[1em]" />
          </div>
          <ContactlessIcon className="size-[clamp(22px,7cqw,46px)] text-white/80" />
        </div>
        {number ? (
          <div className="space-y-1">
            <p className="font-mono text-[clamp(13px,4.4cqw,26px)] tracking-[0.12em] text-white/95">{number}</p>
            <div className="flex items-end justify-between text-[clamp(9px,2.6cqw,14px)] uppercase tracking-[0.16em] text-mist">
              <span className="truncate">{holder}</span>
              {status && <span className="text-gold-light">{status}</span>}
            </div>
          </div>
        ) : (
          <p className="font-display text-[clamp(12px,4.4cqw,24px)] font-medium italic text-gold-light">Save More. Live Better.</p>
        )}
      </div>
    </div>
  );

  if (variant === "flat")
    return (
      <div className={`[container-type:inline-size] ${className}`}>
        {card}
      </div>
    );
  return (
    <div className={`[container-type:inline-size] [perspective:1400px] ${className}`} style={{ ["--rx" as string]: "10deg", ["--ry" as string]: "-18deg", ["--rz" as string]: "-10deg" }}>
      {card}
    </div>
  );
}
