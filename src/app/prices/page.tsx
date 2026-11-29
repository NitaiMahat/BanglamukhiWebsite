import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import { PriceList } from "@/components/price-list";
export const metadata: Metadata = {
  title: "Construction material price list in Nepal",
  description:
    "Request current construction material prices in Thaiba, Godawari, Lalitpur. Public rates appear only when verified by the shop.",
  alternates: languageAlternates("/prices"),
};
export default function Page() {
  return (
    <>
      <PageHeading
        eyebrow="CLEAR PRICES. BETTER PLANNING."
        title="Current material prices."
        description="Ask about current rates, specifications and availability. Build a material list for an itemized project quotation."
      />
      <PriceList />
    </>
  );
}
