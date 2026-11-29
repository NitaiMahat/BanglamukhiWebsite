import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { ContactContent } from "@/components/contact-content";
export const metadata: Metadata = {
  title: "Contact Rabi Mahat in Thaiba, Lalitpur",
  description:
    "Visit Bangalamukhi Enterprises in Thaiba, Godawari, Lalitpur, Nepal. Contact Rabi Mahat for construction materials and bulk quotations.",
  alternates: languageAlternates("/contact"),
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
  const { product } = await searchParams;
  return <ContactContent product={product} />;
}
