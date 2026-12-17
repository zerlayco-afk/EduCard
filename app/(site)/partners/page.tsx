import type { Metadata } from "next";
import Link from "next/link";
import { Map } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PartnerDirectory } from "@/components/partners/PartnerDirectory";
import { DemoNotice } from "@/components/home/FeaturedPartners";
import { getCategories, getPartners } from "@/lib/server/partners";

export const metadata: Metadata = {
  title: "Partner directory",
  description: "Browse every business that accepts EduCard: restaurants, cafés, clothing, gyms, cinemas and entertainment across Baku.",
};

export default async function PartnersPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category }, partners, categories] = await Promise.all([searchParams, getPartners(), getCategories()]);
  return (
    <>
      <PageHeader eyebrow="Partner directory" title="Every place your EduCard" gold="saves you money.">
        Search by name, filter by category, location or discount, and open any partner for details and directions.
      </PageHeader>
      <div className="container-x py-12">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {partners.some((p) => p.is_demo) ? <DemoNotice className="max-w-3xl" /> : <span />}
          <Link href="/map" className="btn-ghost btn-sm shrink-0 self-start sm:self-auto">
            <Map className="size-4" /> View on map
          </Link>
        </div>
        <PartnerDirectory partners={partners} categories={categories.map((c) => ({ slug: c.slug, name: c.name, icon: c.icon }))} initialCategory={category ?? "all"} />
      </div>
    </>
  );
}
