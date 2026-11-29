import { test, expect } from "@playwright/test";
test("Nepali routes render their language and reciprocal SEO alternates before JavaScript", async ({
  request,
}) => {
  const response = await request.get("/ne/contractors");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('<html lang="ne"');
  expect(html).toContain("तपाईंको अर्को कामबारे कुरा गरौँ।");
  expect(html).toContain('hrefLang="en"');
  expect(html).toContain('hrefLang="ne"');
  expect(html).toContain("/ne/contractors");
  const english = await (await request.get("/contractors")).text();
  expect(english).toContain("/ne/contractors");
  expect(english).toContain('hrefLang="ne"');
});
test("Nepali navigation keeps language-specific links and public request form labels", async ({
  page,
}) => {
  await page.goto("/ne/quotation");
  await expect(page.locator("html")).toHaveAttribute("lang", "ne");
  await expect(page.getByLabel("तपाईंको नाम", { exact: true })).toBeVisible();
  await expect(page.locator(".header-search")).toHaveAttribute(
    "action",
    "/ne/products",
  );
  await expect(page.locator(".basket-link")).toHaveAttribute(
    "href",
    "/ne/quotation",
  );
  await page.getByRole("button", { name: /नेपाली \/ English/ }).click();
  await expect(page).toHaveURL(/\/quotation$/);
  await expect(page.getByLabel("Your name", { exact: true })).toBeVisible();
});
