import Link from "next/link";
import { ArrowRight, Info, Store } from "lucide-react";
import type { Category, Partner } from "@/lib/server/partners";
import { PartnerCard } from "@/components/partners/PartnerCard";

export function DemoNotice({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-start gap-2.5 rounded-2xl border border-dashed border-gold/40 bg-gold/[0.05] px-4 py-3 text-[14px] text-gold-light ${className}`}>
      <Info className="mt-0.5 size-4 shrink-0" />
      <span>
        These are <strong>demonstration listings</strong> showing how partners will appear. They aren’t real businesses or signed partnerships. Real partners will be listed here as they join.
      </span>
    </p>
  );
}

export function FeaturedPartners({ partners, categories }: { partners: Partner[]; categories: Category[] }) {
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c]));
  return (
    <section className="section relative bg-gradient-to-b from-transparent via-navy-900/50 to-transparent" aria-labelledby="featured-title">
      <div className="container-x">
        <p className="eyebrow">Featured partners</p>
        <h2 id="featured-title" className="h-section mt-4">Where your EduCard saves you money</h2>
        {partners.some((p) => p.is_demo) && <DemoNotice className="mt-6 max-w-3xl" />}
        {partners.length === 0 ? (
          <div className="card mt-10 flex flex-col items-center px-6 py-16 text-center">
            <Store className="size-10 text-gold" strokeWidth={1.4} />
            <h3 className="mt-4 font-display text-xl font-semibold">Our first partners are joining now</h3>
            <p className="mt-2 max-w-md text-mist">We’re signing up local businesses across Baku. Own one? Partnership is free.</p>
            <Link href="/become-a-partner" className="btn-gold btn-sm mt-6">Become a partner</Link>
          </div>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {partners.map((p) => (
              <li key={p.id}>
                <PartnerCard p={p} categoryName={cat[p.category]?.name ?? p.category} icon={cat[p.category]?.icon ?? "store"} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-10 flex justify-center">
          <Link href="/partners" className="btn-ghost">
            View All Partners <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
