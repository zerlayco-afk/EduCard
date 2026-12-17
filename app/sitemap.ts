import type { MetadataRoute } from "next";
import { getPartners } from "@/lib/server/partners";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const partners = (await getPartners()).filter((p) => !p.is_demo);
  const pages = ["", "/partners", "/map", "/about", "/referral", "/become-a-partner", "/get-card", "/contact", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...partners.map((p) => ({ url: `${SITE.url}/partners/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
