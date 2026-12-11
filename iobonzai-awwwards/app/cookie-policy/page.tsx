import type { Metadata } from "next";
import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";
import PageTransition from "@/components/layout/PageTransition";

export const metadata: Metadata = legalMetadata("cookie-policy");

/** /cookie-policy: verbatim legal text from content/legal/cookie-policy.md, statically generated. */
export default function CookiePolicyPage() {
  return (
    <PageTransition>
      <LegalPage slug="cookie-policy" />
    </PageTransition>
  );
}
