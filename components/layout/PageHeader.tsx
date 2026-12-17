export function PageHeader({ eyebrow, title, gold, children }: { eyebrow: string; title: string; gold?: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-white/[0.06]">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-gold/[0.07] blur-3xl" aria-hidden />
      <div className="container-x relative py-14 sm:py-20">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.08] sm:text-[54px]">
          {title} {gold && <span className="text-gold-grad">{gold}</span>}
        </h1>
        {children && <div className="lead mt-5 max-w-2xl">{children}</div>}
      </div>
    </header>
  );
}
