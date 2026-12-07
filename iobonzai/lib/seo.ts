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
