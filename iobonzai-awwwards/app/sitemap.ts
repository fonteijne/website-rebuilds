import type { MetadataRoute } from "next";
import { legalPages, type LegalSlug } from "@/lib/content";
import { BASE_URL } from "@/lib/seo";

type Entry = { path: string; priority: number; changeFrequency: "monthly" | "yearly" };

/** The same 7 URLs as the old sitemap.xml: the sales page, two conversion pages and four legal pages. */
const entries: Entry[] = [
  { path: "/", priority: 1, changeFrequency: "monthly" },
  { path: "/demo", priority: 0.9, changeFrequency: "monthly" },
  { path: "/get-in-touch", priority: 0.7, changeFrequency: "yearly" },
  ...(Object.keys(legalPages) as LegalSlug[]).map((slug) => ({
    path: `/${slug}`,
    priority: 0.3,
    changeFrequency: "yearly" as const,
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return entries.map(({ path, priority, changeFrequency }) => ({
    url: `${BASE_URL}${path === "/" ? "" : path}`,
    changeFrequency,
    priority,
  }));
}
