import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { LogoSprite } from "@/components/ui/Logo";
import { site } from "@/lib/content";
import { BASE_URL, INDEXABLE } from "@/lib/seo";

// One variable family (all weights in one file), self-hosted by next/font. Manrope is
// the only typeface on iobonzai.com (SIL OFL 1.1).
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: { default: site.title, template: "%s | iO Bonzai" },
  description: site.description,
  applicationName: site.name,
  // No canonical here: it would be inherited by every subpage. Each page sets its own.
  robots: INDEXABLE
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    title: site.ogTitle,
    description: site.ogDescription,
  },
  twitter: { card: "summary_large_image", site: "@io_digital", title: site.ogTitle, description: site.ogDescription },
};

export const viewport: Viewport = {
  themeColor: "#00000f",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  telephone: "+32498611484",
  address: {
    "@type": "PostalAddress",
    streetAddress: site.company.street,
    postalCode: site.company.postalCode,
    addressLocality: site.company.city,
    addressCountry: site.company.countryCode,
  },
  parentOrganization: { "@type": "Organization", name: site.parent.name, url: site.parent.url },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={manrope.variable} suppressHydrationWarning>
      <head>
        {/*
          Before first paint: mark that JS runs, so [data-reveal]/[data-split] only start hidden then.
          Failsafe: if the app has not hydrated after 4 s (blocked or failed JS), drop the class so
          all content shows. SmoothScroll sets data-fx on <html> when it mounts.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.hasAttribute('data-fx'))d.classList.remove('js')},4000)",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="grain min-h-dvh bg-night font-sans text-sand">
        <LogoSprite />
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-cobalt px-5 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to the main content
        </a>
        <SmoothScroll>
          <Header />
          {/*
            SmoothScroll focuses <main> (or the hash target) after a client-side route change, with a
            temporary tabindex="-1", removed on blur or the next pointerdown: a lasting one makes a
            click on plain text keep focus on <main>, and the next Tab then jumps back to the top of
            the page. No outline for that programmatic focus (focus:outline-none here, an inline
            outline: none from SmoothScroll on a section); every control inside keeps its
            :focus-visible ring.
          */}
          <main id="main" className="focus:outline-none">
            {children}
          </main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
