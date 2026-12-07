import type { MetadataRoute } from "next";
import { BASE_URL, INDEXABLE } from "@/lib/seo";

/** Niet live: alles dicht (huisstijl van nandan-surinami). Live: open + sitemap. */
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${BASE_URL}/sitemap.xml` };
}
