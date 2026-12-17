import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { PartnerCard } from "@/components/partners/PartnerCard";
import { FavouriteButton } from "@/components/partners/FavouriteButton";
import { requireUser } from "@/lib/server/auth";
import { favouriteIds, getCategories, getPartners } from "@/lib/server/partners";

export const metadata: Metadata = { title: "Favourites" };

export default async function FavouritesPage() {
  const user = await requireUser("/dashboard/favourites");
  const [partners, categories, favs] = await Promise.all([getPartners(), getCategories(), favouriteIds(user.id)]);
  const cat = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const list = partners.filter((p) => favs.has(p.id));
  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Favourite places</h1>
      <p className="mt-1 text-mist">Your saved partners, all in one place.</p>
      {list.length === 0 ? (
        <div className="card mt-8 flex flex-col items-center px-6 py-16 text-center">
          <Heart className="size-10 text-gold" strokeWidth={1.4} />
          <h2 className="mt-4 font-display text-xl font-semibold">No favourites yet</h2>
          <p className="mt-2 max-w-sm text-mist">Tap the heart on any partner to save it here.</p>
          <Link href="/dashboard/offers" className="btn-gold btn-sm mt-6">Browse offers</Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <li key={p.id}>
              <PartnerCard p={p} categoryName={cat[p.category]?.name ?? p.category} icon={cat[p.category]?.icon ?? "store"}
                action={<FavouriteButton compact partnerId={p.id} initial signedIn returnTo="/dashboard/favourites" />} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
