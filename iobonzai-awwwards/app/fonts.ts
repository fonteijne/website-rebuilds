import localFont from "next/font/local";

/**
 * Two families, two files (SPEC §2.1), self-hosted with next/font/local (never next/font/google).
 * Sources: devDependencies @fontsource-variable/manrope@5.3.2 and @fontsource/geist-mono@5.3.1,
 * latin subset, copied into app/fonts/.
 *
 * - Manrope Variable (wght 200–800): display, text and UI. 24.5 KB. Fallback: manrope-fallback
 *   (metric overrides per weight band, app/globals.css).
 * - Geist Mono 400: labels, indices, running head (single-line nowrap strings only). 9.9 KB.
 *   Its variable is --font-geist-mono (Tailwind's --font-mono theme token points at it).
 * Applied as `${sans.variable} ${mono.variable}` on <html>.
 */
export const sans = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  variable: "--font-manrope",
  // Own fallback faces (app/globals.css, manrope-fallback): several local sources and one face per
  // weight band, so the swap moves nothing on Linux/Android either (next/font's face was
  // local(Arial) only).
  adjustFontFallback: false,
  fallback: ["manrope-fallback"],
  preload: true,
});

export const mono = localFont({
  src: "./fonts/geist-mono-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-geist-mono",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
  preload: true,
});
