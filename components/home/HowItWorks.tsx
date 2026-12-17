import { CreditCard, MapPin, BadgePercent } from "lucide-react";

export function HowItWorks({ price }: { price: number }) {
  const steps = [
    { n: "01", icon: CreditCard, title: "Get your card", text: `Buy your EduCard membership for just ${price} AZN. Your digital card is ready in your account straight away.` },
    { n: "02", icon: MapPin, title: "Discover partners", text: "Explore participating businesses on our website and interactive map, by category or near you." },
    { n: "03", icon: BadgePercent, title: "Save more", text: "Show your live EduCard QR code at a participating location and enjoy your discount." },
  ];
  return (
    <section id="how-it-works" className="section" aria-labelledby="how-title">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center">How EduCard works</p>
          <h2 id="how-title" className="h-section mt-4">Three steps to everyday savings</h2>
        </div>
        <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-[52px] hidden h-px bg-gradient-to-r from-gold/0 via-gold/50 to-gold/0 md:block" aria-hidden />
          {steps.map(({ n, icon: I, title, text }) => (
            <li key={n} className="card relative p-7 text-center transition duration-300 hover:border-gold/30">
              <div className="relative mx-auto grid size-[72px] place-items-center rounded-2xl border border-gold/35 bg-navy-950 shadow-[0_0_40px_-10px_rgba(232,182,92,0.5)]">
                <I className="size-8 text-gold" strokeWidth={1.5} />
              </div>
              <p className="mt-6 font-display text-[13px] font-bold tracking-[0.2em] text-gold">{n}</p>
              <h3 className="mt-1 font-display text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-mist">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
