import { Hero } from "@/components/home/Hero";
import { StatsStrip } from "@/components/home/StatsStrip";
import { Categories } from "@/components/home/Categories";
import { FeaturedPartners } from "@/components/home/FeaturedPartners";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Referral } from "@/components/home/Referral";
import { WhyEduCard } from "@/components/home/WhyEduCard";
import { BecomePartner } from "@/components/home/BecomePartner";
import { FinalCta } from "@/components/home/FinalCta";
import { PartnerMap } from "@/components/map/PartnerMap";
import { getCategories, getFeaturedPartners, getPartners, toMapPoint } from "@/lib/server/partners";
import { programme } from "@/lib/site";


export default async function HomePage() {
  const [categories, featured, all] = await Promise.all([getCategories(), getFeaturedPartners(6), getPartners()]);
  const { priceAzn, rewardAzn } = programme();
  return (
    <>
      <Hero price={priceAzn} />
      <StatsStrip price={priceAzn} reward={rewardAzn} />
      <Categories categories={categories} />
      <FeaturedPartners partners={featured} categories={categories} />
      <section id="map" className="section pt-10" aria-labelledby="map-title">
        <div className="container-x">
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow">Partner map</p>
            <h2 id="map-title" className="h-section mt-4">
              Discover savings <span className="text-gold-grad">around you.</span>
            </h2>
            <p className="lead mt-4">Find participating EduCard businesses near you and discover exclusive offers wherever you go.</p>
          </div>
          <PartnerMap points={all.map(toMapPoint)} categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
        </div>
      </section>
      <HowItWorks price={priceAzn} />
      <Referral reward={rewardAzn} price={priceAzn} />
      <WhyEduCard price={priceAzn} />
      <BecomePartner categories={categories} />
      <FinalCta price={priceAzn} />
    </>
  );
}
