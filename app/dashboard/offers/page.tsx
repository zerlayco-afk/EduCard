import type { Metadata } from "next";
import { PartnerCard } from "@/components/partners/PartnerCard";
import { FavouriteButton } from "@/components/partners/FavouriteButton";
import { DemoNotice } from "@/components/home/FeaturedPartners";
import { requireUser } from "@/lib/server/auth";
import { favouriteIds, getCategories, getPartners } from "@/lib/server/partners";

export const metadata: Metadata = { title: "Partner offers" };

export default async function OffersPage() {
  const user = await requireUser("/dashboard/offers");
  const [partners, categories, favs] = await Promise.all([getPartners(), getCategories(), favouriteIds(user.id)]);
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c]));
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Partner offers</h1>
      <p className="mt-1 text-mist">Every discount available with your EduCard. Tap the heart to save a place.</p>
      {partners.some((p) => p.is_demo) && <DemoNotice className="mt-6" />}
      {categories.map((c) => {
        const list = partners.filter((p) => p.category === c.slug);
        if (!list.length) return null;
        return (
          <section key={c.slug} className="mt-10" aria-labelledby={`cat-${c.slug}`}>
            <h2 id={`cat-${c.slug}`} className="font-display text-xl font-semibold">{c.name}</h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((p) => (
                <li key={p.id}>
                  <PartnerCard p={p} categoryName={cat[p.category]?.name ?? p.category} icon={cat[p.category]?.icon ?? "store"}
                    action={p.id.startsWith("demo-") ? undefined : <FavouriteButton compact partnerId={p.id} initial={favs.has(p.id)} signedIn returnTo="/dashboard/offers" />} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
