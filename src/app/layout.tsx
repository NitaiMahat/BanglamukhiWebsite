import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./industrial.css";
import "./construction.css";
import "./locale.css";
import "./business.css";
import { BusinessProvider } from "@/components/business-provider";
import { getPublicBusiness } from "@/lib/public-business";
import { AcquisitionTracker } from "@/components/acquisition-tracker";
import { headers } from "next/headers";
import { LanguageProvider } from "@/lib/language-context";
import { languageAlternates } from "@/lib/localized-routes";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ClientShell } from "@/components/ui";
import { business, mapLinks } from "@/lib/config";
import { LocalizedText } from "@/components/localized-text";
export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  title: {
    default: "Bangalamukhi Enterprises | Build with confidence in Lalitpur",
    template: "%s | Bangalamukhi Enterprises",
  },
  description:
    "Construction materials in Thaiba, Godawari, Lalitpur. Explore materials, send a handwritten list or BOQ, and request a quotation without an account.",
  alternates: languageAlternates("/"),
  openGraph: {
    type: "website",
    locale: "en_NP",
    siteName: business.name,
    title: business.name,
    description:
      "Your local construction materials partner in Thaiba, Lalitpur.",
    images: [
      {
        url: "/images/hero.jpg",
        width: 1800,
        height: 1200,
        alt: "Construction site",
      },
    ],
  },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1256a0",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const publicBusiness = await getPublicBusiness();
  const routeLanguage =
    (await headers()).get("x-be-route-language") === "ne" ? "ne" : null;
  const ld = {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    name: business.name,
    url: business.url,
    address: {
      "@type": "PostalAddress",
      streetAddress: "J8HW+89X, Thaiba",
      addressLocality: "Godawari",
      addressRegion: "Lalitpur",
      addressCountry: "NP",
    },
    ...(business.phone ? { telephone: business.phone } : {}),
    areaServed: "Lalitpur, Nepal",
    hasMap: mapLinks.listing,
  };
  return (
    <html lang={routeLanguage || "en"}>
      <body>
        <a className="skip-link" href="#main">
          <LocalizedText text="Skip to content" />
        </a>
        <LanguageProvider language={routeLanguage}>
          <BusinessProvider
            settings={publicBusiness.settings}
            products={publicBusiness.products}
          >
            <ClientShell>
              <AcquisitionTracker enabled={publicBusiness.connected} />
              <Header />
              <main id="main">{children}</main>
              <Footer />
            </ClientShell>
          </BusinessProvider>
        </LanguageProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(ld).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
