import type { Metadata, Viewport } from "next";
import "./globals.css";
import { sans, mono } from "./fonts";
import MotionProvider from "@/components/providers/MotionProvider";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Masthead from "@/components/layout/Masthead";
import Footer from "@/components/layout/Footer";
import InViewRoot from "@/components/fx/InViewRoot";
import RegistrationCursor from "@/components/fx/RegistrationCursor";
import { LogoSprite } from "@/components/ui/Logo";
import { site, ui } from "@/lib/content";
import { BASE_URL, INDEXABLE } from "@/lib/seo";
import { FX_LITE } from "@/lib/flags";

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
  themeColor: "#ebe8e3",
  colorScheme: "light",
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

/*
 * Before first paint (SPEC §3.1):
 * - html.js: JS runs, so the initial hidden states of reveals may apply (CSS gates on :root.js).
 * - html[data-motion=off]: the visitor's "Reduce motion" choice (localStorage['io-motion']).
 * - html[data-intro=seen]: the cover intro already played in this tab (sessionStorage['io-intro']).
 * - Failsafe: if the app has not hydrated after 4 s (SmoothScroll sets data-fx), drop .js so all
 *   content shows.
 */
const headScript =
  "var d=document.documentElement;d.classList.add('js');" +
  "try{if(localStorage.getItem('io-motion')==='off')d.setAttribute('data-motion','off');" +
  "if(sessionStorage.getItem('io-intro'))d.setAttribute('data-intro','seen');}catch(e){}" +
  "setTimeout(function(){if(!d.hasAttribute('data-fx'))d.classList.remove('js')},4000)";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
      data-fx-lite={FX_LITE ? "" : undefined}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-dvh bg-sand font-sans text-night">
        <LogoSprite />
        <a href="#main" className="skip-link">
          {ui.skip}
        </a>
        <MotionProvider>
          <SmoothScroll>
            <Masthead />
            {/*
              SmoothScroll focuses <main> (or the hash target) after a client-side route change, with a
              temporary tabindex="-1"; no outline for that programmatic focus. Every page wraps its
              content in <PageTransition> (not this layout: layouts persist across navigations).
            */}
            <main id="main" className="focus:outline-none">
              {children}
            </main>
            <Footer />
            <InViewRoot />
            <RegistrationCursor />
          </SmoothScroll>
        </MotionProvider>
      </body>
    </html>
  );
}
