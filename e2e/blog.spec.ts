import { test, expect } from "@playwright/test";
import { blogPosts } from "../src/lib/blog";
const guide = blogPosts.find((post) => post.kind === "guide")!;

test("blog discovery, filters, bilingual articles and material links work", async ({
  page,
  request,
  context,
}) => {
  await page.goto("/");
  await expect(page.locator(".blog-preview .blog-card")).toHaveCount(3);
  await page
    .getByRole("link", { name: "All news & guides", exact: true })
    .click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(page.locator(".blog-card")).toHaveCount(blogPosts.length);
  await page.getByLabel("Search articles", { exact: true }).fill("delivery");
  await expect(page.locator(".blog-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByLabel("Topic", { exact: true })
    .selectOption("Cement & steel");
  await expect(page.locator(".blog-card")).toHaveCount(1);
  await page
    .getByLabel("Search articles", { exact: true })
    .fill("no-such-guide");
  await expect(
    page.getByRole("heading", { name: "No matching articles" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show all articles" }).click();
  await page
    .getByRole("heading", { name: guide.title.en, exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    guide.title.en,
  );
  await expect(page.locator(".blog-article-body section")).toHaveCount(3);
  await page
    .getByRole("navigation", { name: "In this article" })
    .getByRole("link")
    .last()
    .click();
  await expect(page).toHaveURL(/#confirm-before-buying$/);
  if (!(await page.evaluate(() => !!navigator.share))) {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page
      .getByRole("button", { name: "Share article", exact: true })
      .click();
    await expect(
      page.getByRole("status").filter({ hasText: "Article link copied." }),
    ).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      `/blog/${guide.slug}`,
    );
  }
  await page.getByRole("button", { name: /English \/ नेपाली/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    guide.title.ne,
  );
  await expect(page.locator(".blog-article")).toHaveAttribute("lang", "ne");
  await expect(
    page.locator(".blog-article-body section").first(),
  ).toContainText(guide.sections[0].body.ne);
  await page.getByRole("button", { name: /नेपाली \/ English/ }).click();
  await expect(page.locator(".blog-preview .blog-card")).toHaveCount(3);
  await page
    .getByRole("link", { name: "Browse materials", exact: true })
    .click();
  await expect(page).toHaveURL(/\/products$/);

  for (const post of blogPosts) {
    const response = await request.get(`/blog/${post.slug}`);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(post.title.en.replaceAll("&", "&amp;"));
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).toContain(
      `rel="canonical" href="http://localhost:3000/blog/${post.slug}"`,
    );
    expect(html).toContain('property="og:type" content="article"');
  }
  expect((await request.get("/blog/nonexistent-guide")).status()).toBe(404);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const post of blogPosts) expect(sitemap).toContain(`/blog/${post.slug}`);
});

test("blog pages and translated navigation fit every requested width", async ({
  page,
}) => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of [
      "/blog",
      `/blog/${guide.slug}`,
      `/blog/${blogPosts.find((post) => post.kind === "news")!.slug}`,
    ]) {
      await page.goto(path);
      for (const language of ["en", "ne"]) {
        if (language === "ne")
          await page.getByRole("button", { name: /English \/ नेपाली/ }).click();
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth + 1,
          ),
          `${path} ${language} at ${width}px`,
        ).toBe(true);
      }
      await page.getByRole("button", { name: /नेपाली \/ English/ }).click();
    }
  }
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "News & Guides", exact: true })
    .click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toHaveAttribute("aria-expanded", "false");
});

test("news types, original sources and report dates stay distinct from shop prices", async ({
  page,
  request,
}) => {
  const news = blogPosts.filter((post) => post.kind === "news");
  expect(news).toHaveLength(2);
  expect(blogPosts.filter((post) => post.kind === "guide")).toHaveLength(4);
  await page.goto("/");
  await expect(page.locator(".blog-preview .article-kind-news")).toHaveCount(2);
  await expect(page.locator(".blog-preview .article-kind-guide")).toHaveCount(
    1,
  );
  await page.goto("/blog");
  await page
    .getByRole("button", { name: "Industry News", exact: true })
    .click();
  await expect(page.locator(".blog-card")).toHaveCount(2);
  await expect(
    page.getByRole("button", { name: "Industry News", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Search articles", { exact: true }).fill("Himal Press");
  await expect(page.locator(".blog-card")).toHaveCount(1);
  await expect(page.locator(".blog-card time")).toHaveAttribute(
    "datetime",
    "2026-09-07",
  );
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".blog-card")).toHaveCount(blogPosts.length);
  await page.getByRole("button", { name: "Shop Updates", exact: true }).click();
  await expect(page.locator(".blog-card")).toHaveCount(1);
  await page
    .getByRole("heading", {
      name: "Try our material-list website preview",
      exact: true,
    })
    .click();
  await expect(page.locator(".blog-takeaway")).toContainText(
    "do not reach the shop",
  );
  for (const post of news) {
    await page.goto(`/blog/${post.slug}`);
    const source = page.getByRole("region", { name: "News source" });
    await expect(source).toContainText(post.source!.publisher);
    await expect(source.locator("time").first()).toHaveAttribute(
      "datetime",
      post.source!.published,
    );
    await expect(source.locator("time").last()).toHaveAttribute(
      "datetime",
      post.source!.checked,
    );
    await expect(
      source.getByRole("link", {
        name: "Read the original report",
        exact: true,
      }),
    ).toHaveAttribute("href", post.source!.url);
    await expect(source).toContainText("not the shop’s current price list");
    const html = await (await request.get(`/blog/${post.slug}`)).text();
    expect(html).toContain(`"citation":"${post.source!.url}"`);
    await page.getByRole("button", { name: /English \/ नेपाली/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      post.title.ne,
    );
    await expect(page.locator(".news-source")).toContainText(
      "मूल समाचार पढ्नुहोस्",
    );
    await page.getByRole("button", { name: /नेपाली \/ English/ }).click();
  }
  await page.goto("/blog");
  await page
    .getByRole("button", { name: "Buying Guides", exact: true })
    .click();
  await expect(page.locator(".blog-card")).toHaveCount(4);
});
