"use client";
import { useTranslation } from "@/lib/use-translation";

import Link from "@/components/site-link";
import { useState } from "react";
import { BookOpen, Clock, Search, Share2 } from "lucide-react";
import {
  articleKinds,
  articleKindLabel,
  blogPosts,
  type BlogPost,
} from "@/lib/blog";
import { business } from "@/lib/config";
import { notify, useStore } from "@/lib/store";
import { Photo } from "./photo";
import { BlogCard } from "./blog-card";
import { useDocumentMetadata } from "@/lib/use-document-metadata";

export function BlogIndex() {
  useDocumentMetadata("News & Guides");
  const { tr } = useTranslation();
  const { language } = useStore();
  const ne = language === "ne";
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("");
  const [kind, setKind] = useState<BlogPost["kind"] | "">("");
  const topics = Array.from(
    new Map(
      blogPosts
        .filter((post) => !kind || post.kind === kind)
        .map((post) => [post.topic.en, post.topic]),
    ).values(),
  );
  const query = search.trim().toLocaleLowerCase();
  const posts = blogPosts.filter(
    (post) =>
      (!kind || post.kind === kind) &&
      (!topic || post.topic.en === topic) &&
      [
        post.title.en,
        post.title.ne,
        post.excerpt.en,
        post.excerpt.ne,
        post.topic.en,
        post.topic.ne,
        post.source?.publisher ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(query),
  );
  return (
    <>
      <header className="page-heading blog-heading">
        <div className="container">
          <nav
            className="breadcrumb"
            aria-label={tr(ne ? "पृष्ठको बाटो" : "Breadcrumb")}
          >
            <Link href="/">{tr(ne ? "गृहपृष्ठ" : "Home")}</Link>
            <span>/</span>
            <span>{tr(ne ? "समाचार र मार्गदर्शन" : "News & Guides")}</span>
          </nav>
          <span className="eyebrow">
            {tr(
              ne
                ? "निर्माण उद्योगबारे बुझौँ"
                : "UNDERSTAND THE MATERIALS. FOLLOW THE INDUSTRY.",
            )}
          </span>
          <h1>{tr(ne ? "समाचार र मार्गदर्शन।" : "News & Guides.")}</h1>
          <p>
            {tr(
              ne
                ? "नेपालको निर्माण उद्योगका मिति र स्रोतसहितका समाचार, सजिला खरिद मार्गदर्शन र पसलका जानकारी।"
                : "Dated updates from Nepal’s construction industry, simple buying guides and news from the shop.",
            )}
          </p>
        </div>
      </header>
      <section
        className="section container blog-listing"
        aria-label={tr(
          ne ? "समाचार र मार्गदर्शनका लेख" : "News and guide articles",
        )}
      >
        <div
          className="article-kind-filters"
          role="group"
          aria-label={tr(ne ? "लेखको प्रकार" : "Article type")}
        >
          <button
            aria-pressed={!kind}
            onClick={() => {
              setKind("");
              setTopic("");
            }}
          >
            {tr(ne ? "सबै लेख" : "All articles")}
          </button>
          {articleKinds.map((item) => (
            <button
              key={item.value}
              aria-pressed={kind === item.value}
              onClick={() => {
                setKind(item.value);
                setTopic("");
              }}
            >
              {tr(item.label[language])}
            </button>
          ))}
        </div>
        <div className="blog-filters">
          <label className="field">
            {tr(ne ? "लेख खोज्नुहोस्" : "Search articles")}
            <span className="blog-search">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr(
                  ne
                    ? "सिमेन्ट, पाइप वा डेलिभरी…"
                    : "Try cement, pipes or delivery…",
                )}
              />
            </span>
          </label>
          <label className="field">
            {tr(ne ? "विषय" : "Topic")}
            <select
              aria-label={tr(ne ? "विषय" : "Topic")}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="">{tr(ne ? "सबै विषय" : "All topics")}</option>
              {topics.map((item) => (
                <option key={item.en} value={item.en}>
                  {tr(item[language])}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="blog-results">
          <p role="status">
            {tr(
              ne
                ? `${posts.length} लेख भेटिए`
                : `${posts.length} ${posts.length === 1 ? "article" : "articles"} to explore`,
            )}
          </p>
          {(search || topic || kind) && (
            <button
              className="text-link"
              onClick={() => {
                setSearch("");
                setTopic("");
                setKind("");
              }}
            >
              {tr(ne ? "सबै लेख देखाउनुहोस्" : "Clear filters")}
            </button>
          )}
        </div>
        {posts.length ? (
          <div className="blog-grid">
            {posts.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <div className="blog-empty">
            <BookOpen size={34} />
            <h2>{tr(ne ? "मिल्दो लेख भेटिएन" : "No matching articles")}</h2>
            <p>
              {tr(
                ne
                  ? "अर्को शब्द खोज्नुहोस् वा सबै लेख हेर्नुहोस्।"
                  : "Try another word or clear the filters to see every article.",
              )}
            </p>
            <button
              className="btn btn-outline"
              onClick={() => {
                setSearch("");
                setTopic("");
                setKind("");
              }}
            >
              {tr(ne ? "सबै लेख हेर्नुहोस्" : "Show all articles")}
            </button>
          </div>
        )}
        <div className="blog-help">
          <div>
            <h2>
              {tr(ne ? "अझै केही सोध्न चाहनुहुन्छ?" : "Still have a question?")}
            </h2>
            <p>
              {tr(
                ne
                  ? "आफ्नो सूची लिएर थाइबामा रवि महतसँग कुरा गर्नुहोस्।"
                  : "Bring your material list and talk to Rabi Mahat in Thaiba.",
              )}
            </p>
          </div>
          <Link href="/contact" className="btn">
            {tr(ne ? "रविसँग सहयोग माग्नुहोस्" : "Ask Rabi for help")}
          </Link>
        </div>
      </section>
    </>
  );
}

export function BlogArticle({
  post,
  related,
}: {
  post: BlogPost;
  related: BlogPost[];
}) {
  const { tr, dateLabel } = useTranslation();
  const { language } = useStore();
  useDocumentMetadata(post.title[language], post.excerpt[language]);
  const ne = language === "ne";
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({
          title: post.title[language],
          url: window.location.href,
        });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        notify(ne ? "लेखको लिङ्क कपी भयो।" : "Article link copied.");
      } else
        notify(
          ne
            ? "ब्राउजरको ठेगाना कपी गरेर पठाउनुहोस्।"
            : "Copy the page address from your browser to share this article.",
        );
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        notify(
          ne
            ? "ब्राउजरको ठेगाना कपी गरेर पठाउनुहोस्।"
            : "Copy the page address from your browser to share this article.",
        );
    }
  }
  return (
    <>
      <article className="container blog-article" lang={ne ? "ne" : "en"}>
        <nav
          className="breadcrumb"
          aria-label={tr(ne ? "पृष्ठको बाटो" : "Breadcrumb")}
        >
          <Link href="/">{tr(ne ? "गृहपृष्ठ" : "Home")}</Link>
          <span>/</span>
          <Link href="/blog">
            {tr(ne ? "समाचार र मार्गदर्शन" : "News & Guides")}
          </Link>
          <span>/</span>
          <span>{tr(post.topic[language])}</span>
        </nav>
        <header className="blog-article-header">
          <div className="article-heading-labels">
            <span className={`article-kind article-kind-${post.kind}`}>
              {tr(articleKindLabel(post.kind)[language])}
            </span>
            <span className="eyebrow">{tr(post.topic[language])}</span>
          </div>
          <h1>{tr(post.title[language])}</h1>
          <p className="blog-deck">{tr(post.excerpt[language])}</p>
          <div className="blog-byline">
            <span>
              {tr(post.kind === "news" ? (ne ? "सारांश: " : "Summary by ") : "")}
              {tr(business.name)}
            </span>
            <time dateTime={post.published}>
              {tr(dateLabel(post.published))}
            </time>
            <span>
              <Clock size={15} aria-hidden="true" />
              {tr(post.readMinutes)} {tr(ne ? "मिनेट" : "min read")}
            </span>
            <button className="text-link" onClick={share}>
              <Share2 size={16} />
              {tr(ne ? "लेख पठाउनुहोस्" : "Share article")}
            </button>
          </div>
        </header>
        <Photo
          src={post.image}
          alt={tr(post.imageAlt)}
          className="blog-article-image"
          priority
          sizes="(max-width: 800px) 100vw, 85vw"
        />
        <div className="blog-article-layout">
          <div className="blog-article-body">
            <div className="blog-takeaway">
              <strong>{tr(ne ? "पहिले यो सम्झनुहोस्" : "Start here")}</strong>
              <p>{tr(post.takeaway[language])}</p>
            </div>
            {post.source && (
              <section
                className="news-source"
                aria-label={tr(ne ? "समाचारको स्रोत" : "News source")}
              >
                <h2>{tr(ne ? "मूल समाचारको स्रोत" : "Original reporting")}</h2>
                <p>
                  <strong>{tr(post.source.publisher)}</strong>
                  <br />
                  {tr(ne ? "समाचार प्रकाशित: " : "Source published: ")}
                  <time dateTime={post.source.published}>
                    {tr(dateLabel(post.source.published))}
                  </time>
                  <br />
                  {tr(ne ? "स्रोत जाँच गरिएको: " : "Source checked: ")}
                  <time dateTime={post.source.checked}>
                    {tr(dateLabel(post.source.checked))}
                  </time>
                </p>
                <a
                  href={post.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  {tr(ne ? "मूल समाचार पढ्नुहोस्" : "Read the original report")}
                </a>
                <p className="news-editorial-note">
                  {tr(
                    ne
                      ? "माथिको शीर्षक र तलको सारांश हाम्रै शब्दमा तयार गरिएको हो। खरिदकर्ताका लागि सुझाव हाम्रो सम्पादकीय टिप्पणी हो। तस्बिर सामग्रीको उदाहरण हो, समाचारको घटनास्थलको होइन। यो समाचार पसलको हालको मूल्यसूची होइन।"
                      : "Our headline and summary are written in our own words. Buyer suggestions are our editorial context. The image is representative, not a photograph of the reported event. This report is not the shop’s current price list.",
                  )}
                </p>
              </section>
            )}
            {post.sections.map((section) => (
              <section id={section.id} key={section.id}>
                <h2>{tr(section.title[language])}</h2>
                <p>{tr(section.body[language])}</p>
                {section.checklist && (
                  <ul>
                    {section.checklist.map((item) => (
                      <li key={item.en}>{tr(item[language])}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <div className="blog-next-step">
              <h2>
                {tr(
                  ne
                    ? "आफ्नो सामग्री सूची तयार गर्नुहोस्।"
                    : "Ready to make your material list?",
                )}
              </h2>
              <p>
                {tr(
                  ne
                    ? "सामग्री हेर्नुहोस् वा आफ्नो प्रश्न लिएर रविसँग कुरा गर्नुहोस्।"
                    : "Browse the materials or bring your questions to Rabi. You can ask for help before deciding.",
                )}
              </p>
              <div>
                <Link className="btn" href={post.materialsHref}>
                  {tr(ne ? "सामग्री हेर्नुहोस्" : "Browse materials")}
                </Link>
                <Link className="btn btn-outline" href="/contact">
                  {tr(ne ? "रविसँग कुरा गर्नुहोस्" : "Talk to Rabi")}
                </Link>
              </div>
            </div>
          </div>
          <aside className="blog-sidebar">
            <nav aria-label={tr(ne ? "यस लेखमा" : "In this article")}>
              <h2>{tr(ne ? "यस लेखमा" : "In this article")}</h2>
              {post.sections.map((section) => (
                <a key={section.id} href={`#${section.id}`}>
                  {tr(section.title[language])}
                </a>
              ))}
            </nav>
            <div>
              <BookOpen size={25} />
              <h2>{tr(ne ? "अनुमान गर्नुपर्दैन।" : "You don’t have to guess.")}</h2>
              <p>
                {tr(
                  ne
                    ? "साइज वा परिमाण पक्का छैन? आफ्नो मिस्त्रीको सूची ल्याउनुहोस् र सहयोग माग्नुहोस्।"
                    : "Unsure about a size or quantity? Bring your builder’s list and ask for help.",
                )}
              </p>
              <Link className="text-link" href="/contact">
                {tr(ne ? "रवि महतसँग कुरा गर्नुहोस्" : "Talk to Rabi Mahat")}
              </Link>
            </div>
          </aside>
        </div>
      </article>
      <section className="section blog-preview">
        <div className="container">
          <div className="section-heading">
            <h2>
              {tr(ne ? "थप समाचार र मार्गदर्शन" : "More news & useful guides.")}
            </h2>
            <Link className="text-link" href="/blog">
              {tr(ne ? "सबै लेख" : "All articles")}
            </Link>
          </div>
          <div className="blog-grid blog-preview-grid">
            {related.map((item) => (
              <BlogCard key={item.slug} post={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
