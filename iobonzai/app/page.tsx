import type { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import Clients from "@/components/sections/Clients";
import Problem from "@/components/sections/Problem";
import Platform from "@/components/sections/Platform";
import HowItWorks from "@/components/sections/HowItWorks";
import UseCases from "@/components/sections/UseCases";
import TextBand from "@/components/sections/TextBand";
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
 * The sales page. Order (research blueprint, see README):
 * hero → proof → problem → solution → how → use cases → demo CTA → models →
 * stakeholders → security → platform + people → FAQ → final CTA with form.
 */
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <Clients />
      <Problem />
      <Platform />
      <HowItWorks />
      <UseCases />
      <TextBand />
      <DemoBand />
      <Models />
      <Why />
      <Security />
      <BuiltByIo />
      <Faq />
      <FinalCta />
    </>
  );
}
