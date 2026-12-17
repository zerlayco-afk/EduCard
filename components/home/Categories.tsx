import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/lib/server/partners";
import { CategoryArt } from "@/components/ui/CategoryArt";

export function Categories({ categories }: { categories: Category[] }) {
  return (
    <section id="categories" className="section" aria-labelledby="cat-title">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow">Partner categories</p>
            <h2 id="cat-title" className="h-section mt-4">
              Your favourite places. <span className="text-gold-grad">Better prices.</span>
            </h2>
            <p className="lead mt-4 max-w-xl">Restaurants, cafés, clothing, gyms, cinemas and entertainment. One card for the places you already love.</p>
          </div>
          <Link href="/partners" className="btn-ghost btn-sm self-start lg:self-auto">
            View All Partners <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/partners?category=${c.slug}`} className="group card relative block h-full overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-[0_30px_60px_-25px_rgba(232,182,92,0.35)]">
                <CategoryArt slug={c.slug} icon={c.icon} className="h-36 sm:h-44" />
                <div className="p-4">
                  <h3 className="font-display text-[17px] font-semibold">{c.name}</h3>
                  <p className="mt-1 line-clamp-2 min-h-[2.6em] text-[13px] leading-snug text-mist">{c.description}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-gold-light transition group-hover:gap-2.5">
                    Explore <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
