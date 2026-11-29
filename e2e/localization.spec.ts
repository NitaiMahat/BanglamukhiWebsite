import { test, expect } from "@playwright/test";
test.use({ actionTimeout: 15000 });

const languageKey = "bangalamukhi-language-v1";
const nepali = async (page: import("@playwright/test").Page) => {
  await expect(page.locator("html")).toHaveAttribute("lang", "ne");
  await expect(page.locator("main h1")).toContainText(/[\u0900-\u097f]/);
};

test("Nepal country defaults to Nepali and explicit English survives navigation, reload and another tab", async ({
  page,
  context,
  request,
}) => {
  await context.setExtraHTTPHeaders({ "x-vercel-ip-country": "NP" });
  const response = await request.get("/api/locale", {
    headers: { "x-vercel-ip-country": "NP" },
  });
  expect(await response.json()).toEqual({ country: "NP" });
  expect(response.headers()["cache-control"]).toContain("no-store");
  await page.goto("/");
  await nepali(page);
  await expect(
    page.locator('.blog-card time[datetime="2026-09-07"]'),
  ).toContainText("सेप्टेम्बर");
  await page.getByRole("button", { name: /नेपाली \/ English/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goto("/products");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Materials for your build.",
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), languageKey),
  ).toBe("en");
  const second = await context.newPage();
  await second.goto("/about");
  await expect(second.getByRole("heading", { level: 1 })).toHaveText(
    "A stronger foundation. Together.",
  );
  await page.getByRole("button", { name: /English \/ नेपाली/ }).click();
  await expect(second.locator("html")).toHaveAttribute("lang", "ne");
  await second.close();
});

test("Nepal time zone and Nepali browser preference work without a country service", async ({
  browser,
  baseURL,
}) => {
  for (const settings of [
    { locale: "en-US", timezoneId: "Asia/Kathmandu" },
    { locale: "ne-NP", timezoneId: "America/Chicago" },
  ]) {
    const context = await browser.newContext({ baseURL, ...settings });
    await context.route("**/api/locale", (route) => route.abort());
    const page = await context.newPage();
    await page.goto("/");
    await nepali(page);
    await expect(page.locator("#hero-title")).toContainText("निर्माण");
    await expect(page.locator(".console-price strong")).toContainText("मूल्य");
    await context.close();
  }
});

test("a late country response cannot replace a manual selection, including when commerce storage is corrupt", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/locale", async (route) => {
    await gate;
    await route.fulfill({ json: { country: "NP" } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /English \/ नेपाली/ }).click();
  await page.getByRole("button", { name: /नेपाली \/ English/ }).click();
  release();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.evaluate((key) => {
    localStorage.setItem(key, "ne");
    localStorage.setItem("bangalamukhi-demo-v1", "invalid JSON");
  }, languageKey);
  await page.reload();
  await nepali(page);
  await expect(page.locator(".storage-warning")).toContainText("ब्राउजर");
});
