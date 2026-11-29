import { languageAlternates } from "@/lib/localized-routes";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticle } from "@/components/blog";
import { blogPosts, findBlogPost } from "@/lib/blog";
import { business } from "@/lib/config";

export const dynamicParams = false;
export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const post = findBlogPost((await params).slug);
  if (!post) notFound();
  return {
    title: post.title.en,
    description: post.excerpt.en,
    alternates: languageAlternates(`/blog/${post.slug}`),
    openGraph: {
      type: "article",
      title: post.title.en,
      description: post.excerpt.en,
      url: `/blog/${post.slug}`,
      publishedTime: post.published,
      images: [{ url: post.image, alt: post.imageAlt }],
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = findBlogPost((await params).slug);
  if (!post) notFound();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title.en,
    description: post.excerpt.en,
    image: new URL(post.image, business.url).toString(),
    datePublished: post.published,
    dateModified: post.published,
    author: { "@type": "Organization", name: business.name, url: business.url },
    publisher: {
      "@type": "Organization",
      name: business.name,
      url: business.url,
    },
    mainEntityOfPage: new URL(`/blog/${post.slug}`, business.url).toString(),
    inLanguage: "en",
    articleSection: post.topic.en,
    ...(post.source
      ? {
          citation: post.source.url,
          isBasedOn: {
            "@type": "NewsArticle",
            url: post.source.url,
            datePublished: post.source.published,
            publisher: { "@type": "Organization", name: post.source.publisher },
          },
        }
      : {}),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <BlogArticle
        post={post}
        related={blogPosts
          .filter((item) => item.slug !== post.slug)
          .slice(0, 3)}
      />
    </>
  );
}
