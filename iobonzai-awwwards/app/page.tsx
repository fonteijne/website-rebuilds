import type { Metadata } from "next";
import PageTransition from "@/components/layout/PageTransition";
import Hero from "@/components/sections/Hero";
import Clients from "@/components/sections/Clients";
import Problem from "@/components/sections/Problem";
import Platform from "@/components/sections/Platform";
import HowItWorks from "@/components/sections/HowItWorks";
import UseCases from "@/components/sections/UseCases";
import Interlude from "@/components/sections/Interlude";
import DemoBand from "@/components/sections/DemoBand";
import Models from "@/components/sections/Models";
import Why from "@/components/sections/Why";
import Security from "@/components/sections/Security";
import BuiltByIo from "@/components/sections/BuiltByIo";
import Faq from "@/components/sections/Faq";
import FinalCta from "@/components/sections/FinalCta";
import { faq, site } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: site.title },
  alternates: { canonical: "/" },
  // Adds og:url. openGraph replaces the layout's object (shallow merge), so repeat the shared fields.
  // No `images` on purpose: this page sits next to app/opengraph-image.jpg, and Next adds that
  // colocated file whenever the page's openGraph has no `images` key.
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    url: "/",
    title: site.ogTitle,
    description: site.ogDescription,
  },
};

/** FAQ rich results: same answers as the visible accordion. */
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

/**
 * The sales page, "In Register" (SPEC §4). Order (same as site 1): cover → clients → 01 problem →
 * 02 platform → 03 how it works → 04 use cases → interlude → 05 demo band → 06 models → 07 why →
 * 08 security → 09 built by iO → 10 FAQ → 11 final CTA with the demo form.
 */
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
      <PageTransition>
        <Hero />
        <Clients />
        <Problem />
        <Platform />
        <HowItWorks />
        <UseCases />
        <Interlude />
        <DemoBand />
        <Models />
        <Why />
        <Security />
        <BuiltByIo />
        <Faq />
        <FinalCta />
      </PageTransition>
    </>
  );
}
