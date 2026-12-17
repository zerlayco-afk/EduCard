/** One-series daily bar chart. Thin gold bars, recessive axis, full-column hover targets with tooltips, plus a table for screen readers. */
export function DailyBars({ title, data }: { title: string; data: { day: string; n: number }[] }) {
  const W = 420, H = 140, PAD_B = 20, PAD_T = 14;
  const max = Math.max(1, ...data.map((d) => d.n));
  const col = W / data.length;
  const bw = Math.min(18, col - 2);
  const label = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <figure className="card p-5">
      <figcaption className="flex items-baseline justify-between">
        <span className="font-semibold">{title}</span>
        <span className="text-[13px] text-mist">Last 14 days · {data.reduce((a, b) => a + b.n, 0)} total</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={`${title}, daily, last 14 days`}>
        <line x1="0" x2={W} y1={H - PAD_B} y2={H - PAD_B} stroke="rgb(255 255 255 / 0.12)" />
        <text x="0" y="10" fill="#7d889b" fontSize="10">{max}</text>
        <line x1="18" x2={W} y1={PAD_T} y2={PAD_T} stroke="rgb(255 255 255 / 0.05)" strokeDasharray="3 4" />
        {data.map((d, i) => {
          const h = (d.n / max) * (H - PAD_B - PAD_T);
          const x = i * col + (col - bw) / 2;
          return (
            <g key={d.day} className="group">
              <rect x={i * col} y={0} width={col} height={H - PAD_B} fill="transparent" className="group-hover:fill-white/[0.04]">
                <title>{`${label(d.day)}: ${d.n}`}</title>
              </rect>
              {d.n > 0 && <path d={`M${x} ${H - PAD_B} V${H - PAD_B - h + 4} q0 -4 4 -4 h${bw - 8} q4 0 4 4 V${H - PAD_B} Z`} fill="#e8b65c" className="pointer-events-none" />}
              {(i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)) && (
                <text x={i * col + col / 2} y={H - 5} textAnchor="middle" fill="#7d889b" fontSize="10">{label(d.day)}</text>
              )}
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>{data.map((d) => <tr key={d.day}><th scope="row">{label(d.day)}</th><td>{d.n}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
