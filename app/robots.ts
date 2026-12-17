import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/api", "/verify", "/pay", "/get-card/status"] }], sitemap: `${SITE.url}/sitemap.xml` };
}
