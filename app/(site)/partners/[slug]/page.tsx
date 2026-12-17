import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Globe, MapPin, Navigation, Phone, QrCode } from "lucide-react";
import { InstagramIcon } from "@/components/brand/Icons";
import { CategoryArt } from "@/components/ui/CategoryArt";
import { FavouriteButton } from "@/components/partners/FavouriteButton";
import { PartnerCard } from "@/components/partners/PartnerCard";
import { getUser } from "@/lib/server/auth";
import { favouriteIds, getCategories, getPartner, getPartners } from "@/lib/server/partners";
import { directionsUrl, SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPartner((await params).slug);
  if (!p) return { title: "Partner not found" };
  return {
    title: `${p.name}: ${p.discount_pct}% off with EduCard`,
    description: p.description || `${p.discount_pct}% off at ${p.name} with your EduCard.`,
    robots: p.is_demo ? { index: false } : undefined,
  };
}

const igUrl = (v: string) => (v.startsWith("http") ? v : `https://instagram.com/${v.replace(/^@/, "")}`);

export default async function PartnerPage({ params }: Props) {
  const { slug } = await params;
  const [p, categories, all, user] = await Promise.all([getPartner(slug), getCategories(), getPartners(), getUser()]);
  if (!p) notFound();
  const cat = categories.find((c) => c.slug === p.category);
  const fav = user && !p.is_demo && !p.id.startsWith("demo-") ? (await favouriteIds(user.id)).has(p.id) : false;
  const similar = all.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 3);
  const jsonLd = !p.is_demo && {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: p.name, address: p.address, url: `${SITE.url}/partners/${p.slug}`,
    ...(p.lat != null && { geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng } }),
  };

  return (
    <div className="container-x py-10">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <Link href="/partners" className="inline-flex items-center gap-1.5 text-[14px] text-mist hover:text-white">
        <ArrowLeft className="size-4" /> All partners
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="card overflow-hidden">
          <CategoryArt slug={p.category} icon={cat?.icon ?? "store"} photo={p.image_url} className="h-64 sm:h-80" />
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-gold">{cat?.name ?? p.category}</span>
              {p.is_demo && <span className="badge-demo">Demo listing: not a real business</span>}
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{p.name}</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-mist">{p.description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {p.lat != null && p.lng != null && (
                <a href={directionsUrl(p.lat, p.lng)} target="_blank" rel="noopener noreferrer" className="btn-gold">
                  <Navigation className="size-4" /> Get directions
                </a>
              )}
              {!p.is_demo && !p.id.startsWith("demo-") && <FavouriteButton partnerId={p.id} initial={fav} signedIn={!!user} returnTo={`/partners/${p.slug}`} />}
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="card-gold p-6 sm:p-7">
            <p className="text-[13px] uppercase tracking-[0.16em] text-mist">EduCard discount</p>
            <p className="mt-1 font-display text-6xl font-extrabold text-gold-grad">−{p.discount_pct}%</p>
            {p.discount_terms && <p className="mt-3 text-[14.5px] text-white/85">{p.discount_terms}</p>}
            <div className="mt-6 flex items-start gap-3 rounded-xl bg-navy-950/60 p-4 text-[14px] text-mist">
              <QrCode className="mt-0.5 size-5 shrink-0 text-gold" />
              Show the live QR code from your EduCard dashboard before paying. Staff scan it to confirm your membership.
            </div>
            <Link href="/get-card" className="btn-gold mt-6 w-full">Get your EduCard <ArrowRight className="size-4" /></Link>
          </div>
          <div className="card space-y-4 p-6 text-[14.5px]">
            <h2 className="font-display text-lg font-semibold">Location & contact</h2>
            <p className="flex items-start gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" /> {p.address || `${p.district}, ${p.city}`}</p>
            {p.phone && <p className="flex items-center gap-3"><Phone className="size-4 text-gold" /> <a href={`tel:${p.phone.replace(/\s/g, "")}`} className="hover:text-gold-light">{p.phone}</a></p>}
            {p.website && <p className="flex items-center gap-3"><Globe className="size-4 text-gold" /> <a href={p.website} target="_blank" rel="noopener noreferrer" className="truncate hover:text-gold-light">{p.website.replace(/^https?:\/\//, "")}</a></p>}
            {p.instagram && <p className="flex items-center gap-3"><InstagramIcon className="size-4 text-gold" /> <a href={igUrl(p.instagram)} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">{p.instagram}</a></p>}
            {p.lat != null && <Link href={`/map`} className="inline-flex items-center gap-1.5 font-semibold text-gold-light">See it on the map <ArrowRight className="size-4" /></Link>}
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-16" aria-labelledby="similar-title">
          <h2 id="similar-title" className="font-display text-2xl font-semibold">More {cat?.name.toLowerCase() ?? "partners"}</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <li key={s.id}><PartnerCard p={s} categoryName={cat?.name ?? s.category} icon={cat?.icon ?? "store"} /></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
