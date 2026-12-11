import type { Metadata } from "next";
import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";
import PageTransition from "@/components/layout/PageTransition";

export const metadata: Metadata = legalMetadata("privacy-policy");

/** /privacy-policy: verbatim legal text from content/legal/privacy-policy.md, statically generated. */
export default function PrivacyPolicyPage() {
  return (
    <PageTransition>
      <LegalPage slug="privacy-policy" />
    </PageTransition>
  );
}
