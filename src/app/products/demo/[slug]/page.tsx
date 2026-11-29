import type { Metadata } from "next";
import { LocalProduct } from "@/components/local-product";
export const metadata: Metadata = {
  title: "Local demo material",
  robots: { index: false, follow: false },
  alternates: { canonical: "/products" },
};
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <LocalProduct slug={slug} />;
}
