import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import { CategoryDirectory } from "@/components/category-directory";
export const metadata: Metadata = {
  title: "Browse all construction & supply categories",
  description:
    "Explore building materials, bathroom products, tools, electricals, appliances and other demo supply categories. Request sourcing and quotations in Thaiba, Lalitpur.",
  alternates: languageAlternates("/categories"),
};
export default function Page() {
  return (
    <>
      <PageHeading
        eyebrow="FIND THE RIGHT MATERIALS"
        title="Every category. One place."
        description="Browse by department or search for what your project needs, from the foundation through finishing and building systems."
      />
      <CategoryDirectory />
    </>
  );
}
