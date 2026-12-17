import { Gift, LayoutGrid, Tag, Wallet } from "lucide-react";

export function StatsStrip({ price, reward }: { price: number; reward: number }) {
  const items = [
    { icon: Tag, big: "10–15%", small: "Exclusive discounts" },
    { icon: Wallet, big: `${price} AZN`, small: "Affordable membership" },
    { icon: Gift, big: `${reward} AZN`, small: "For every referral" },
    { icon: LayoutGrid, big: "Many categories", small: "One membership" },
  ];
  return (
    <section aria-label="EduCard at a glance" className="relative border-y border-white/[0.06] bg-navy-950/60 backdrop-blur">
      <ul className="container-x grid grid-cols-2 gap-y-8 py-9 lg:grid-cols-4 lg:divide-x lg:divide-white/[0.08]">
        {items.map(({ icon: I, big, small }) => (
          <li key={small} className="flex items-center gap-4 lg:justify-center">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-gold/25 bg-gold/[0.07]">
              <I className="size-6 text-gold" strokeWidth={1.6} />
            </span>
            <span>
              <span className="block font-display text-[19px] font-semibold sm:text-xl">{big}</span>
              <span className="block text-[13.5px] text-mist">{small}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
