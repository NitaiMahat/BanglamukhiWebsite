"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { Clock } from "lucide-react";
import { articleKindLabel, type BlogSummary } from "@/lib/blog-types";

import { useStoreSelector } from "@/lib/store";
import { Photo } from "./photo";
export function BlogCard({ post }: { post: BlogSummary }) {
  const { tr, dateLabel } = useTranslation();
  const language = useStoreSelector((s) => s.language);
  return (
    <article className="blog-card">
      <Link href={`/blog/${post.slug}`} className="blog-card-link">
        <Photo
          src={post.image}
          alt={tr(post.imageAlt)}
          sizes="(max-width: 650px) 100vw, (max-width: 1000px) 50vw, 40vw"
        />
        <div className="blog-card-copy">
          <div className="blog-meta">
            <span className={`article-kind article-kind-${post.kind}`}>
              {tr(articleKindLabel(post.kind)[language])}
            </span>
            <span>
              <Clock size={14} aria-hidden="true" />
              {tr(post.readMinutes)}{" "}
              {tr(language === "ne" ? "मिनेट" : "min read")}
            </span>
          </div>
          <h3>{tr(post.title[language])}</h3>
          <p>{tr(post.excerpt[language])}</p>
          <div className="blog-card-source">
            {tr(
              post.source
                ? `${language === "ne" ? "स्रोत" : "Source"}: ${post.source.publisher} · `
                : "",
            )}
            <time dateTime={post.source?.published ?? post.published}>
              {tr(dateLabel(post.source?.published ?? post.published))}
            </time>
          </div>
          <span className="blog-read">
            {tr(
              language === "ne"
                ? "लेख पढ्नुहोस्"
                : post.kind === "guide"
                  ? "Read guide"
                  : "Read update",
            )}
          </span>
        </div>
      </Link>
    </article>
  );
}
