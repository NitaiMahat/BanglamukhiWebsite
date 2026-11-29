import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HomePage from "@/app/page";
import ProductsPage from "@/app/products/page";
import ProductPage from "@/app/products/[slug]/page";
import CategoriesPage from "@/app/categories/page";
import CategoryPage from "@/app/categories/[slug]/page";
import ContactPage from "@/app/contact/page";
import QuotationPage from "@/app/quotation/page";
import ContractorPage from "@/app/contractors/page";
import AboutPage from "@/app/about/page";
import PricesPage from "@/app/prices/page";
import ToolsPage from "@/app/tools/page";
import BlogPage from "@/app/blog/page";
import BlogPostPage from "@/app/blog/[slug]/page";
import PrivacyPage from "@/app/privacy/page";
import CreditsPage from "@/app/image-credits/page";
import { getPublicBusiness } from "@/lib/public-business";
import { categories } from "@/lib/products";
import { findBlogPost } from "@/lib/blog";
import { translate } from "@/lib/i18n";
import { languageAlternates } from "@/lib/localized-routes";
type Props = {
  params: Promise<{ segments?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
const titles: Record<string, string> = {
  "": "थाइबा, गोदावरीमा निर्माण सामग्री",
  products: "निर्माण सामग्री",
  categories: "सामग्रीका वर्गहरू",
  quotation: "सामग्रीको मूल्य प्रस्ताव माग्नुहोस्",
  contractors: "ठेकेदार र निर्माणकर्मीका लागि",
  contact: "पसल र सम्पर्क विवरण",
  about: "हाम्रो स्थानीय व्यवसाय",
  prices: "हालको सामग्री मूल्य",
  tools: "निर्माणको अनुमान गर्ने उपकरण",
  blog: "समाचार र खरिद मार्गदर्शन",
  privacy: "गोपनीयता र सामग्री अनुरोध",
  "image-credits": "तस्वीरका स्रोतहरू",
};
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { segments = [] } = await params;
  const path = segments.length ? `/${segments.join("/")}` : "/";
  let title = titles[segments[0] || ""] || "निर्माण सामग्री";
  let description =
    "थाइबा, गोदावरी, ललितपुरको बंगलामुखी इन्टरप्राइजेज। सामग्रीको सूची, फोटो वा BOQ पठाएर मूल्य र उपलब्धताबारे सोध्नुहोस्।";
  if (segments[0] === "products" && segments.length === 2) {
    const p = (await getPublicBusiness()).products.find(
      (p) => p.slug === segments[1],
    );
    if (!p) notFound();
    title = p.nameNe || translate(p.name, "ne");
    description = `${title} को विवरण, हालको मूल्य र उपलब्धता बंगलामुखी इन्टरप्राइजेजसँग पुष्टि गर्नुहोस्।`;
  }
  if (segments[0] === "categories" && segments.length === 2) {
    const c = categories.find((c) => c.slug === segments[1]);
    if (!c) notFound();
    title = translate(c.name, "ne");
  }
  if (segments[0] === "blog" && segments.length === 2) {
    const post = findBlogPost(segments[1]);
    if (!post) notFound();
    title = post.title.ne;
    description = post.excerpt.ne;
  }
  const alternates = languageAlternates(path);
  return {
    title,
    description,
    alternates: {
      ...alternates,
      canonical: path === "/" ? "/ne" : `/ne${path}`,
    },
    openGraph: { locale: "ne_NP", title, description },
  };
}
export default async function Page({ params, searchParams }: Props) {
  const { segments = [] } = await params;
  const [root, slug] = segments;
  if (segments.length > 2) notFound();
  if (!root) return <HomePage />;
  if (root === "products")
    return slug ? (
      <ProductPage params={Promise.resolve({ slug })} />
    ) : (
      <ProductsPage searchParams={searchParams} />
    );
  if (root === "categories")
    return slug ? (
      <CategoryPage params={Promise.resolve({ slug })} />
    ) : (
      <CategoriesPage />
    );
  if (root === "blog")
    return slug ? (
      <BlogPostPage params={Promise.resolve({ slug })} />
    ) : (
      <BlogPage />
    );
  if (slug) notFound();
  const pages: Record<string, React.ReactNode> = {
    quotation: <QuotationPage />,
    contractors: <ContractorPage />,
    about: <AboutPage />,
    prices: <PricesPage />,
    tools: <ToolsPage />,
    privacy: <PrivacyPage />,
    "image-credits": <CreditsPage />,
  };
  if (root === "contact") return <ContactPage searchParams={searchParams} />;
  if (!(root in pages)) notFound();
  return pages[root];
}
