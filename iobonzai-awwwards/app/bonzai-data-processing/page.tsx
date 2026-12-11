import type { Metadata } from "next";
import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";
import PageTransition from "@/components/layout/PageTransition";

export const metadata: Metadata = legalMetadata("bonzai-data-processing");

/** /bonzai-data-processing: verbatim legal text from content/legal/bonzai-data-processing.md, statically generated. */
export default function BonzaiDataProcessingPage() {
  return (
    <PageTransition>
      <LegalPage slug="bonzai-data-processing" />
    </PageTransition>
  );
}
