import type { Metadata } from "next";
import { PartnerMap } from "@/components/map/PartnerMap";
import { getCategories, getPartners, toMapPoint } from "@/lib/server/partners";

export const metadata: Metadata = {
  title: "Partner map",
  description: "Find EduCard partners near you on an interactive map of Baku, with discounts, directions and category filters.",
};

export default async function MapPage() {
  const [partners, categories] = await Promise.all([getPartners(), getCategories()]);
  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Partner map</p>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Discover savings <span className="text-gold-grad">around you.</span>
          </h1>
        </div>
        <p className="max-w-md text-[15px] text-mist">Tap a marker for the discount, address and directions. Allow location to see what’s closest.</p>
      </div>
      <PartnerMap variant="full" points={partners.map(toMapPoint)} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
    </div>
  );
}
