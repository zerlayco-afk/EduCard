import "server-only";
import { cache } from "react";
import { sql, hasDatabase } from "./db";
import demo from "@/data/demo-partners.json";

export type Category = { slug: string; name: string; description: string; icon: string; sort: number; active: boolean };
export type Partner = {
  id: string; slug: string; name: string; category: string; description: string;
  discount_pct: number; discount_terms: string; address: string; district: string; city: string;
  lat: number | null; lng: number | null; phone: string | null; website: string | null; instagram: string | null;
  image_url: string | null; logo_url: string | null; is_demo: boolean; featured: boolean; active: boolean;
};

const FALLBACK_CATEGORIES: Category[] = [
  { slug: "restaurants", name: "Restaurants", description: "From quick lunches to dinners out with friends.", icon: "utensils", sort: 1, active: true },
  { slug: "cafes", name: "Cafés", description: "Coffee, study sessions and sweet breaks.", icon: "coffee", sort: 2, active: true },
  { slug: "clothing", name: "Clothing", description: "Fashion, footwear and everyday essentials.", icon: "shirt", sort: 3, active: true },
  { slug: "gyms", name: "Gyms", description: "Fitness clubs, studios and sports centres.", icon: "dumbbell", sort: 4, active: true },
  { slug: "cinemas", name: "Cinemas", description: "New releases and movie nights for less.", icon: "clapperboard", sort: 5, active: true },
  { slug: "entertainment", name: "Entertainment", description: "Bowling, escape rooms, games and more.", icon: "sparkles", sort: 6, active: true },
];

/** Used only when no database is connected (static preview), so the pages can still be reviewed. Always is_demo. */
const FALLBACK_PARTNERS: Partner[] = (demo as Array<Record<string, unknown>>).map((p, i) => ({
  id: `demo-${i}`, slug: String(p.slug), name: String(p.name), category: String(p.category), description: String(p.description),
  discount_pct: Number(p.discount_pct), discount_terms: String(p.discount_terms), address: `Sample address (demo) · ${p.district} district`,
  district: String(p.district), city: "Baku", lat: Number(p.lat), lng: Number(p.lng), phone: null, website: null, instagram: null,
  image_url: null, logo_url: null, is_demo: true, featured: Boolean(p.featured), active: true,
}));


async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDatabase()) return fallback;
  try {
    return await fn();
  } catch (e) {
    console.error("[partners] query failed, using fallback", e);
    return fallback;
  }
}

export const getCategories = cache(() =>
  safe(() => sql<Category[]>`select slug, name, description, icon, sort, active from categories where active order by sort, name`, FALLBACK_CATEGORIES),
);

export const getAllCategories = () => sql<Category[]>`select slug, name, description, icon, sort, active from categories order by sort, name`;

export const getPartners = cache(() =>
  safe(
    () => sql<Partner[]>`
      select id, slug, name, category, description, discount_pct, discount_terms, address, district, city, lat, lng, phone, website, instagram,
             image_url, logo_url, is_demo, featured, active
      from partners where active order by is_demo, featured desc, name`,
    FALLBACK_PARTNERS,
  ),
);

export const getPartner = cache(async (slug: string) => (await getPartners()).find((p) => p.slug === slug) ?? null);

export async function getFeaturedPartners(limit = 6) {
  const all = await getPartners();
  const featured = all.filter((p) => p.featured);
  return (featured.length ? featured : all).slice(0, limit);
}

/** Fields the browser map needs (no internal ids beyond slug). */
export function toMapPoint(p: Partner) {
  return { slug: p.slug, name: p.name, category: p.category, discount: p.discount_pct, address: p.address, district: p.district, lat: p.lat, lng: p.lng, demo: p.is_demo };
}
export type MapPoint = ReturnType<typeof toMapPoint>;

export async function favouriteIds(userId: string) {
  const rows = await sql<{ partner_id: string }[]>`select partner_id from favourites where user_id = ${userId}`;
  return new Set(rows.map((r) => r.partner_id));
}
