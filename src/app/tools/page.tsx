import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import { Calculators } from "@/components/calculators";
export const metadata: Metadata = {
  title: "Construction calculators",
  description:
    "Estimate steel weight, cement cost, water tank capacity and a construction budget. Add calculated materials to your quotation.",
  alternates: languageAlternates("/tools"),
};
export default function Page() {
  return (
    <>
      <PageHeading
        eyebrow="PLAN BEFORE YOU POUR"
        title="Build with a clearer picture."
        description="Practical calculators for your next project. Estimate your requirements, then talk to us about the materials."
      />
      <Calculators />
    </>
  );
}
