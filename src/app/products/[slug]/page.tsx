import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicBusiness } from "@/lib/public-business";
import { business } from "@/lib/config";
import { ProductDetail } from "@/components/product-detail";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await getPublicBusiness();
  const p = products.find((p) => p.slug === slug);
  if (!p) notFound();
  return {
    title: p?.name || "Product not found",
    description: p
      ? `${p.name} in Thaiba, Godawari, Lalitpur. Discuss specifications, current pricing and availability with Bangalamukhi Enterprises.`
      : "Material not found.",
    alternates: languageAlternates(`/products/${slug}`),
    openGraph: p
      ? { title: p.name, description: p.description, images: [p.image] }
      : undefined,
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { products } = await getPublicBusiness();
  const p = products.find((p) => p.slug === slug);
  if (!p) notFound();
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: `${business.url}${p.image}`,
    sku: p.id,
    brand: { "@type": "Brand", name: p.brand },
    category: p.category,
  };
  return (
    <>
      <ProductDetail product={p} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(ld).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
