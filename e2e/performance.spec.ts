import { test, expect } from "@playwright/test";

test("header searches retain the document and refresh the current catalog query", async ({
  page,
}) => {
  await page.goto("/products");
  await page.evaluate(() => {
    (window as Window & { appVisitMarker?: string }).appVisitMarker =
      "same-document";
  });
  for (const query of ["Shivam", "CPVC Tee"]) {
    await page.locator('.header-search [name="q"]').fill(query);
    await page.locator(".header-search button").click();
    await expect(page.getByLabel("Search catalog")).toHaveValue(query);
    await expect(page.locator(".product-card").first()).toContainText(query);
    expect(
      await page.evaluate(
        () => (window as Window & { appVisitMarker?: string }).appVisitMarker,
      ),
    ).toBe("same-document");
  }
});

test("arrival avoids unrelated route prefetches and maps load only when requested", async ({
  page,
}) => {
  const speculative: string[] = [];
  const maps: string[] = [];
  page.on("request", (request) => {
    if (request.headers()["next-router-prefetch"] === "1")
      speculative.push(request.url());
    if (request.url().includes("maps.google.com/maps?"))
      maps.push(request.url());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(speculative).toEqual([]);
  await expect(page.locator(".category-grid .category-card")).toHaveCount(6);
  await page.locator(".location-map").scrollIntoViewIfNeeded();
  await expect(page.locator(".location-map iframe")).toHaveCount(0);
  expect(maps).toEqual([]);
  await page.getByRole("button", { name: "Load interactive map" }).click();
  await expect(page.locator(".location-map iframe")).toHaveAttribute(
    "loading",
    "lazy",
  );
  await expect(
    page.getByRole("link", { name: "Get Directions" }),
  ).toHaveAttribute("href", /destination_place_id=/);
});

test("catalog renders in small batches and search still covers the full collection", async ({
  page,
}) => {
  await page.goto("/products");
  await expect(page.locator(".product-card")).toHaveCount(24);
  for (const count of [48, 72, 88]) {
    await page.getByRole("button", { name: "Show more materials" }).click();
    await expect(page.locator(".product-card")).toHaveCount(count);
  }
  await expect(
    page.getByRole("button", { name: "Show more materials" }),
  ).toHaveCount(0);
  await page.getByLabel("Search catalog").fill("Smart Switch Controller");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".product-card")).toContainText(
    "Smart Switch Controller",
  );
  await page.getByLabel("Search catalog").fill("स्मार्ट स्विच");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator(".product-card")).toContainText(
    "Smart Switch Controller",
  );
  await page.goto("/categories");
  await page.getByLabel("Search categories").fill("सिमेन्ट");
  await expect(page.locator(".category-card")).toHaveCount(2);
  await expect(page.locator(".category-card")).toContainText([
    "Cement",
    "Portland Cement",
  ]);
});

test("data-saving visitors get a settled construction scene", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
      configurable: true,
    }),
  );
  await page.goto("/");
  await expect(page.locator(".construction-scene")).toHaveAttribute(
    "data-playing",
    "false",
  );
  await expect(page.locator(".construction-scene")).toHaveAttribute(
    "data-stage",
    "2",
  );
});
