import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { ImageCreditsContent } from "@/components/image-credits-content";
export const metadata: Metadata = {
  title: "Sample product images & credits",
  description:
    "Sources and credits for the representative product images in the Bangalamukhi demo catalog.",
  alternates: languageAlternates("/image-credits"),
};
export default function Page() {
  return <ImageCreditsContent />;
}
