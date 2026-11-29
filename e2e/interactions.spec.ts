import { test, expect } from "@playwright/test";

test("house builds automatically without labels or controls and respects reduced motion", async ({
  page,
}) => {
  await page.goto("/");
  const scene = page.locator(".construction-scene");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-playing", "true");
  await expect(scene.getByRole("button")).toHaveCount(0);
  await expect(scene).toHaveText("");
  await expect(scene.getByRole("img")).toHaveAccessibleName(
    "House construction with workers",
  );
  await expect(scene).toHaveAttribute("data-stage", "1", { timeout: 2500 });
  await expect(scene).toHaveAttribute("data-stage", "2", { timeout: 2500 });
  await expect(scene).toHaveAttribute("data-playing", "false", {
    timeout: 2500,
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-stage", "2");
  await expect(scene).toHaveAttribute("data-playing", "false");
  await expect(scene.locator(".worker-arm")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(scene).toHaveAttribute("data-playing", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(scene).toHaveAttribute("data-stage", "2");
  await expect(scene).toHaveAttribute("data-playing", "false");
});

test("automatic construction scene fits phones through desktops and waits until visible", async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 320, height: 600 },
  });
  const page = await context.newPage();
  await page.goto("/");
  const scene = page.locator(".construction-scene");
  await expect(scene).toHaveAttribute("data-playing", "false");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-playing", "true");
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    const art = await page.locator(".building-art").boundingBox();
    expect(art!.width).toBeGreaterThan(200);
    expect(art!.x + art!.width).toBeLessThanOrEqual(width);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
  }
  await context.close();
});

test("material selector supports keyboard navigation and the material-list action is prominent", async ({
  page,
}) => {
  const mapRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().startsWith("https://maps.google.com/maps?"))
      mapRequests.push(request.url());
  });
  await page.goto("/");
  const tabs = page.getByRole("tablist", { name: "Explore material types" });
  await tabs.getByRole("tab", { name: "Cement", exact: true }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Cement");
  await page.keyboard.press("ArrowRight");
  await expect(
    tabs.getByRole("tab", { name: "Pipes", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(
    tabs.getByRole("tab", { name: "Tanks", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Home");
  await expect(
    tabs.getByRole("tab", { name: "Steel", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  expect(mapRequests).toHaveLength(0);
  await expect(
    page.getByRole("link", { name: "Send a material list", exact: true }),
  ).toBeVisible();
  await page.locator(".location-map").scrollIntoViewIfNeeded();
  await expect(page.locator(".location-map iframe")).toHaveCount(0);
  await page.getByRole("button", { name: "Load interactive map" }).click();
  await expect(page.locator(".location-map iframe")).toHaveAttribute(
    "loading",
    "lazy",
  );
});

test("product quick view works with hover, quantities, small screens and reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/products");
  await page
    .getByLabel("Search catalog")
    .fill("Panchakanya TMT Steel Rod 12mm");
  const card = page.locator(".product-card").first();
  await card.hover();
  const trigger = card.getByRole("button", {
    name: "Quick view Panchakanya TMT Steel Rod 12mm",
    exact: true,
  });
  await expect(trigger).toHaveCSS("opacity", "1");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Material quick view" });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Quick view quantity").fill("10");
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `Quick view at ${width}px`,
    ).toBe(true);
    const box = await dialog.boundingBox();
    expect(box!.width).toBeLessThanOrEqual(width);
  }
  await dialog
    .getByRole("button", { name: "Add to my list", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  await page.goto("/quotation");
  await expect(page.locator('.material-row input[type="number"]')).toHaveValue(
    "10",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".material-image")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.getByRole("tab", { name: "Cement", exact: true }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Cement");
});
