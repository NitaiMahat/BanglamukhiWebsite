import { test, expect } from "@playwright/test";
import { products, categories } from "../src/lib/products";

test("every product image loads, describes its item and has a working credit anchor", async ({
  page,
  request,
}) => {
  const sources = [...new Set(products.map((p) => p.image))];
  for (const source of sources) {
    const response = await request.get(source);
    expect(response.ok(), source).toBe(true);
    expect(response.headers()["content-type"], source).toMatch(/^image\//);
  }
  await page.goto("/products");
  await page.getByLabel("Search catalog").fill("CPVC Tee");
  const card = page.locator(".product-card").first();
  await expect(card.locator(".sample-image-label")).toHaveText("Sample photo");
  const image = card.getByRole("img");
  await expect(image).toHaveAttribute("alt", /CPVC tee fitting/);
  await expect
    .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  await card.getByRole("heading").click();
  await page.getByRole("link", { name: "Image details", exact: true }).click();
  await expect(page).toHaveURL(/image-credits#cpvc-tee$/);
  await expect(page.locator("#cpvc-tee")).toContainText(
    "Cream CPVC tee fitting",
  );
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
  }
});

test("existing saved catalogs receive the new images and image fallbacks recover when the source changes", async ({
  page,
}) => {
  await page.addInitScript(
    ({ products, categories }) => {
      if (localStorage.getItem("images-migration-tested")) return;
      localStorage.setItem("images-migration-tested", "yes");
      const legacy = products.map((p) => ({
        ...p,
        image: categories.find((c) => c.slug === p.category)!.image,
      }));
      legacy.find((p) => p.id === "p35")!.price = 99;
      localStorage.setItem(
        "bangalamukhi-demo-v1",
        JSON.stringify({
          products: legacy,
          basket: [{ productId: "p35", quantity: 10, variant: "20mm" }],
          quotes: [],
          language: "en",
          catalogVersion: 2,
        }),
      );
    },
    { products, categories },
  );
  await page.goto("/products");
  await page.getByLabel("Search catalog").fill("CPVC Elbow");
  await expect(
    page.locator(".product-card").first().getByRole("img"),
  ).toHaveAttribute("alt", /Cream CPVC elbow/);
  await expect(page.locator(".product-card").first()).toContainText(
    "Request current price",
  );
  await page.goto("/quotation");
  await expect(page.locator('.material-row input[type="number"]')).toHaveValue(
    "10",
  );
  await page.route(
    (url) =>
      url.pathname === "/_next/image" &&
      (url.searchParams.get("url")?.includes("cement-bags-photo") ?? false),
    (route) => route.abort(),
  );
  await page.goto("/");
  await page.getByRole("tab", { name: "Cement", exact: true }).click();
  await expect(page.locator(".material-image img")).toHaveAttribute(
    "src",
    /fallback/,
  );
  await page.getByRole("tab", { name: "Pipes", exact: true }).click();
  await expect(page.locator(".material-image img")).toHaveAttribute(
    "src",
    /pvc-pipe/,
  );
});
