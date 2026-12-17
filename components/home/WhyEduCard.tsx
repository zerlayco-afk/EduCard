import { BadgePercent, LayoutGrid, Smartphone, Wallet } from "lucide-react";

export function WhyEduCard({ price }: { price: number }) {
  const items = [
    { icon: Wallet, title: "Affordable membership", text: `One payment of ${price} AZN. Less than a coffee, and it pays for itself on your first visit.` },
    { icon: BadgePercent, title: "Exclusive partner discounts", text: "Preferred discounts of 10–15% at participating local businesses." },
    { icon: LayoutGrid, title: "Every part of your life", text: "Food, coffee, fashion, fitness, films and fun. One card covers them all." },
    { icon: Smartphone, title: "Convenient and digital", text: "Your card lives on your phone, with a live QR code partners can verify in seconds." },
  ];
  return (
    <section id="benefits" className="section bg-gradient-to-b from-transparent via-navy-900/40 to-transparent" aria-labelledby="why-title">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center">Why EduCard?</p>
          <h2 id="why-title" className="h-section mt-4">Small price. Real savings.</h2>
          <p className="lead mt-4">Built for school and university students, young professionals and anyone who likes to save, and for the local businesses they love.</p>
        </div>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: I, title, text }) => (
            <li key={title} className="group card p-7 transition duration-300 hover:-translate-y-1 hover:border-gold/30">
              <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-gold/25 to-gold/5 ring-1 ring-gold/30 transition group-hover:from-gold/35">
                <I className="size-7 text-gold-light" strokeWidth={1.5} />
              </span>
              <h3 className="mt-6 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mist">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
