import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog";

export const metadata: Metadata = {
  title: "News & Guides | Nepal construction materials",
  description:
    "Sourced Nepal construction industry news, practical English and Nepali buying guides and shop updates from Bangalamukhi Enterprises in Thaiba, Lalitpur.",
  alternates: languageAlternates("/blog"),
  openGraph: {
    title: "News & Guides from Bangalamukhi Enterprises",
    description:
      "Dated industry updates and clear buying advice for construction materials in Nepal.",
    url: "/blog",
    images: ["/images/hero.jpg"],
  },
};

export default function Page() {
  return <BlogIndex />;
}
