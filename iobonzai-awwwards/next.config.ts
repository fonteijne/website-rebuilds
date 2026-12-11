import type { NextConfig } from "next";

/**
 * Rebuild staat nog niet live: standaard noindex. Bij livegang in Vercel
 * SITE_INDEXABLE=true zetten (zelfde flag als lib/seo.ts) en opnieuw deployen.
 */
const indexable = process.env.SITE_INDEXABLE === "true";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Next 16: qualities is verplicht als allowlist (default [75]); elke `quality`-prop moet hierin staan.
    qualities: [60, 75],
    deviceSizes: [480, 640, 828, 1080, 1280, 1600, 1920],
    minimumCacheTTL: 2678400,
  },
  // The live site's og:url for /demo and /get-in-touch; keeps old links and shares working.
  // Next keeps the query string (e.g. ?hsLang=en).
  async redirects() {
    return [{ source: "/book-a-demo", destination: "/demo", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...(indexable
            ? []
            : [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" }]),
          { key: "Referrer-Policy", value: indexable ? "strict-origin-when-cross-origin" : "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default config;
