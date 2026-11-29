import { homepageBlogPosts } from "@/lib/blog";
import { BlogPreviewSection } from "./blog-preview-section";

export function BlogPreview() {
  const summaries = homepageBlogPosts.map(
    ({
      slug,
      title,
      excerpt,
      topic,
      image,
      imageAlt,
      published,
      readMinutes,
      kind,
      source,
    }) => ({
      slug,
      title,
      excerpt,
      topic,
      image,
      imageAlt,
      published,
      readMinutes,
      kind,
      ...(source ? { source } : {}),
    }),
  );
  return <BlogPreviewSection posts={summaries} />;
}
