import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { PageHeading } from "@/components/page-heading";
export const metadata: Metadata = {
  title: "Construction materials",
  description:
    "Browse steel, cement, PVC pipes, tanks, roofing and hardware in Lalitpur. Filter by brand and price, and request a negotiable bulk quotation.",
  alternates: languageAlternates("/products"),
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = await searchParams;
  return (
    <>
      <PageHeading
        eyebrow="FROM FOUNDATION TO FINISH"
        title="Materials for your build."
        description="Explore materials and specifications, then send your list to discuss current prices and availability."
      />
      <Catalog
        key={typeof q === "string" ? q : ""}
        query={typeof q === "string" ? q : ""}
      />
    </>
  );
}
