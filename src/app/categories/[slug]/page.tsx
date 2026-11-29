import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories } from "@/lib/products";
import { Catalog } from "@/components/catalog";
import { PageHeading } from "@/components/page-heading";
export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = categories.find((c) => c.slug === slug);
  return {
    title: c?.name || "Category not found",
    description: `Explore ${c?.name} for construction in Thaiba, Godawari, Lalitpur. Discuss current prices, specifications and a project quotation.`,
    alternates: languageAlternates(`/categories/${slug}`),
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = categories.find((c) => c.slug === slug);
  if (!c) notFound();
  return (
    <>
      <PageHeading
        eyebrow="CONSTRUCTION MATERIALS IN LALITPUR"
        title={c.name}
        description={
          c.text +
          " Explore materials and discuss your project with Rabi Mahat."
        }
      />
      <Catalog category={slug} />
    </>
  );
}
