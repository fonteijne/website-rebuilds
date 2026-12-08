import type { Metadata } from "next";
import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";

export const metadata: Metadata = legalMetadata("privacy-policy");

/** /privacy-policy: verbatim legal text from content/legal/privacy-policy.md, statically generated. */
export default function PrivacyPolicyPage() {
  return <LegalPage slug="privacy-policy" />;
}
