import type { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/seo";

/** Zelfde paden als de oude sitemap.xml (voeg juridische pagina's toe zodra ze herbouwd zijn). */
const paths = ["/", "/demo"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((p) => ({
    url: `${BASE_URL}${p === "/" ? "" : p}`,
    changeFrequency: "monthly",
    priority: p === "/" ? 1 : 0.8,
  }));
}
