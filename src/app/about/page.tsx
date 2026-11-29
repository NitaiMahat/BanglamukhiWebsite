import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { AboutContent } from "@/components/about-content";
export const metadata: Metadata = {
  title: "About our local construction supply business",
  description:
    "Bangalamukhi Enterprises is a family-owned hardware and construction-material business in Thaiba, Godawari, Lalitpur. Contact Rabi Mahat about your material list.",
  alternates: languageAlternates("/about"),
};
export default function Page() {
  return <AboutContent />;
}
