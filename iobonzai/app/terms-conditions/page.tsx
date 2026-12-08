import type { Metadata } from "next";
import LegalPage, { legalMetadata } from "@/components/legal/LegalPage";

export const metadata: Metadata = legalMetadata("terms-conditions");

/** /terms-conditions: verbatim legal text from content/legal/terms-conditions.md, statically generated. */
export default function TermsConditionsPage() {
  return <LegalPage slug="terms-conditions" />;
}
