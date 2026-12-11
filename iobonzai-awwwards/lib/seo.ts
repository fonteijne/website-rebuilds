/**
 * Indexeerbaarheid en basis-URL op één plek (gebruikt door layout-metadata,
 * robots.ts en sitemap.ts; next.config.ts leest dezelfde env var).
 *
 * - SITE_INDEXABLE=true          → pas bij livegang (default: noindex).
 * - NEXT_PUBLIC_SITE_URL         → bij livegang "https://www.iobonzai.com".
 * - VERCEL_PROJECT_PRODUCTION_URL → door Vercel gezet (zonder https://), ook in previews.
 */
export const INDEXABLE = process.env.SITE_INDEXABLE === "true";

export const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

/**
 * Shared social image (app/opengraph-image.jpg, served at this path). Child routes that set
 * `openGraph`/`twitter` lose the inherited file-based image, so they pass this explicitly.
 */
export const OG_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "iO Bonzai platform: unified, secure AI across tools and workflows",
} as const;
