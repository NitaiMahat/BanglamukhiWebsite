import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { PrivacyContent } from "@/components/privacy-content";
export const metadata: Metadata = {
  title: "Privacy & demo terms",
  alternates: languageAlternates("/privacy"),
};
export default function Page() {
  return <PrivacyContent />;
}
