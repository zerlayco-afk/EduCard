/** Navy gift box with a gold ribbon and sparkles. Decorative. */
export function GiftIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 300" className={className} aria-hidden>
      <defs>
        <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5d18a" /><stop offset="0.5" stopColor="#e8b65c" /><stop offset="1" stopColor="#a87a32" /></linearGradient>
        <linearGradient id="g-box" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1d3660" /><stop offset="1" stopColor="#071426" /></linearGradient>
        <linearGradient id="g-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0d1f3a" /><stop offset="1" stopColor="#040c1a" /></linearGradient>
        <radialGradient id="g-glow"><stop offset="0" stopColor="#e8b65c" stopOpacity="0.45" /><stop offset="1" stopColor="#e8b65c" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="160" cy="250" rx="140" ry="40" fill="url(#g-glow)" />
      {/* box body */}
      <path d="M70 140 L160 165 L160 270 L70 245 Z" fill="url(#g-box)" />
      <path d="M160 165 L250 140 L250 245 L160 270 Z" fill="url(#g-side)" />
      {/* lid */}
      <path d="M58 118 L160 146 L262 118 L160 92 Z" fill="#1d3660" />
      <path d="M58 118 L160 146 L160 166 L58 138 Z" fill="#14294a" />
      <path d="M160 146 L262 118 L262 138 L160 166 Z" fill="#0b1a31" />
      {/* ribbons */}
      <path d="M103 104 L205 131 L205 151 L103 124 Z" fill="url(#g-gold)" opacity="0.95" />
      <path d="M205 151 L205 258 L190 262 L190 155 Z" fill="url(#g-gold)" />
      <path d="M103 124 L103 150 L118 154 L118 128 Z" fill="url(#g-gold)" opacity="0.8" />
      <path d="M118 154 L118 252 L103 248 L103 150 Z" fill="url(#g-gold)" opacity="0.85" />
      {/* bow */}
      <path d="M155 112 C120 70 95 80 100 100 C104 118 135 118 155 112 Z" fill="url(#g-gold)" />
      <path d="M160 112 C190 66 222 76 218 98 C214 118 182 118 160 112 Z" fill="url(#g-gold)" />
      <path d="M150 112 L135 150 L148 146 L156 116 Z M164 112 L182 148 L169 146 L160 116 Z" fill="#c99540" />
      <ellipse cx="157" cy="111" rx="11" ry="8" fill="#f5d18a" />
      {/* sparkles */}
      {[ [262, 60, 14], [48, 76, 9], [286, 190, 8], [36, 200, 6], [222, 36, 6] ].map(([x, y, r], i) => (
        <path key={i} d={`M${x} ${y - r}L${x + r * 0.18} ${y - r * 0.18}L${x + r} ${y}L${x + r * 0.18} ${y + r * 0.18}L${x} ${y + r}L${x - r * 0.18} ${y + r * 0.18}L${x - r} ${y}L${x - r * 0.18} ${y - r * 0.18}Z`} fill="#f5d18a" opacity={0.9 - i * 0.1} />
      ))}
    </svg>
  );
}
