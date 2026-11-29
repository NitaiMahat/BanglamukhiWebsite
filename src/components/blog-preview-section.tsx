"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { BookOpen } from "lucide-react";
import type { BlogSummary } from "@/lib/blog-types";
import { useStoreSelector } from "@/lib/store";
import { BlogCard } from "./blog-card";
export function BlogPreviewSection({ posts }: { posts: BlogSummary[] }) {
  const { tr } = useTranslation();
  const language = useStoreSelector((s) => s.language);
  const ne = language === "ne";
  return (
    <section className="section blog-preview" aria-labelledby="home-blog-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              {tr(
                ne
                  ? "उद्योग समाचार र उपयोगी मार्गदर्शन"
                  : "INDUSTRY NEWS. PRACTICAL GUIDES.",
              )}
            </span>
            <h2 id="home-blog-title">
              {tr(ne ? "समाचार र मार्गदर्शन।" : "News & Guides.")}
            </h2>
          </div>
          <Link href="/blog" className="text-link">
            <BookOpen size={18} />
            {tr(ne ? "सबै लेख हेर्नुहोस्" : "All news & guides")}
          </Link>
        </div>
        <div className="blog-grid blog-preview-grid">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
