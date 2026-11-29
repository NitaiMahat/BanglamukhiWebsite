import type { MetadataRoute } from "next";
import { business } from "@/lib/config";
import { categories } from "@/lib/products";
import { blogPosts } from "@/lib/blog";
import { getPublicBusiness } from "@/lib/public-business";
export const dynamic="force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products: publicProducts } = await getPublicBusiness();
  return [
    "",
    "/products",
    "/categories",
    "/prices",
    "/tools",
    "/about",
    "/contact",
    "/privacy",
    "/image-credits",
    "/blog",
    "/quotation",
    "/contractors",
    ...blogPosts.map((post) => `/blog/${post.slug}`),
    ...publicProducts.map((p) => `/products/${p.slug}`),
    ...categories.filter(c=>publicProducts.some(p=>p.category===c.slug)).map((c) => `/categories/${c.slug}`),
  ].flatMap((path) =>
    [path, path ? `/ne${path}` : "/ne"].map((localizedPath) => ({
      url: `${business.url}${localizedPath}`,
      alternates: {
        languages: {
          en: `${business.url}${path}`,
          ne: `${business.url}${path ? `/ne${path}` : "/ne"}`,
        },
      },
      changeFrequency: path === "/prices" ? "daily" : "weekly",
      priority: path === "" ? 1 : path.startsWith("/products/") ? 0.8 : 0.7,
    })),
  );
}
