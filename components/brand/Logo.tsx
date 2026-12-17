import Link from "next/link";

const star = (cx: number, cy: number, r: number) => {
  const w = r * 0.16;
  return `M${cx} ${cy - r}L${cx + w} ${cy - w}L${cx + r} ${cy}L${cx + w} ${cy + w}L${cx} ${cy + r}L${cx - w} ${cy + w}L${cx - r} ${cy}L${cx - w} ${cy - w}Z`;
};

/** The EduCard ticket mark: an "E" ticket with a % stub and two sparkles. */
export function LogoMark({ className = "h-9 w-auto", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="255 255 570 450" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id="edu-mark-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5d18a" />
          <stop offset="0.55" stopColor="#e8b65c" />
          <stop offset="1" stopColor="#c99540" />
        </linearGradient>
      </defs>
      <path
        fill="url(#edu-mark-gold)"
        d="M307 405H705A45 45 0 0 1 750 450V519A33 33 0 0 0 750 585V653A45 45 0 0 1 705 698H307A45 45 0 0 1 262 653V585A33 33 0 0 0 262 519V450A45 45 0 0 1 307 405Z"
      />
      <g fill="#0b1628">
        <rect x="342" y="445" width="46" height="195" rx="9" />
        <rect x="342" y="445" width="243" height="37" rx="9" />
        <rect x="342" y="525" width="213" height="37" rx="9" />
        <rect x="342" y="603" width="243" height="37" rx="9" />
        <circle cx="670" cy="513" r="12" />
        <circle cx="714" cy="591" r="12" />
      </g>
      <line x1="626" y1="442" x2="626" y2="672" stroke="#0b1628" strokeWidth="7" strokeLinecap="round" strokeDasharray="10 16" />
      <line x1="661" y1="604" x2="723" y2="498" stroke="#0b1628" strokeWidth="8" strokeLinecap="round" />
      <path fill="url(#edu-mark-gold)" d={star(750, 350, 68)} />
      <path fill="url(#edu-mark-gold)" d={star(678, 277, 26)} />
    </svg>
  );
}

export function Wordmark({ className = "text-[26px]" }: { className?: string }) {
  return (
    <span className={`font-display font-bold leading-none tracking-tight ${className}`}>
      <span className="text-white">Edu</span>
      <span className="text-gold-grad">Card</span>
    </span>
  );
}

export function Logo({ href = "/", className = "" }: { href?: string | null; className?: string }) {
  const inner = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-8 w-auto sm:h-9" />
      <Wordmark className="text-[24px] sm:text-[27px]" />
    </span>
  );
  return href ? (
    <Link href={href} aria-label="EduCard home" className="rounded-lg">
      {inner}
    </Link>
  ) : (
    inner
  );
}
