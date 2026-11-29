import { test, expect, type Page, type Locator } from "@playwright/test";
import { defaultBusinessSettings } from "../src/lib/business-settings";

test.use({
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
  locale: "en-US",
});
test.beforeEach(async ({ page }) => {
  await page.route("**/api/events", (route) => route.fulfill({ status: 204 }));
});
async function fits(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
}
async function touchTarget(control: Locator) {
  const box = await control.boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
}

for (const width of [320, 390, 430]) {
  test(`phone navigation and search work by touch at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 568 });
    await page.goto("/");
    const toggle = page.getByRole("button", {
      name: "Open navigation",
      exact: true,
    });
    await touchTarget(toggle);
    await touchTarget(page.locator(".language-btn"));
    await touchTarget(page.locator(".basket-link"));
    await toggle.tap();
    await expect(page.locator(".mobile-toggle")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    const menu = page.locator("#site-navigation");
    await expect(menu).toBeVisible();
    expect((await menu.boundingBox())!.height).toBeLessThanOrEqual(
      568 - 120 - 64,
    );
    await menu.getByLabel("Search products").fill("CPVC Tee");
    await expect(page.locator(".mobile-assistance")).toBeHidden();
    await menu.getByRole("button", { name: "Search", exact: true }).tap();
    await expect(page).toHaveURL(/\/products\?q=CPVC(?:\+|%20)Tee$/);
    await expect(page.getByLabel("Search catalog")).toHaveValue("CPVC Tee");
    await expect(menu).toBeHidden();
    await fits(page);
    await toggle.tap();
    await page.locator(".topbar").tap({ position: { x: 1, y: 1 } });
    await expect(menu).toBeHidden();
    await toggle.tap();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.tap();
    await menu.getByRole("link", { name: "Contact", exact: true }).tap();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(menu).toBeHidden();
    await expect(
      page.locator('.mobile-assistance a[href="tel:+9779841233821"]'),
    ).toBeVisible();
    await expect(
      page.locator('.mobile-assistance a[href*="maps"]'),
    ).toHaveAttribute("target", "_blank");
  });
}

for (const [language, width] of [
  ["en", 320],
  ["ne", 390],
] as const) {
  test(`${language} phone material list, attachment and confirmation work by touch`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 });
    let submission = "";
    await page.route("**/api/inquiries", async (route) => {
      if (route.request().method() === "GET")
        return route.fulfill({ json: { configured: true } });
      submission = route.request().postDataBuffer()!.toString();
      await route.fulfill({
        status: 201,
        json: { reference: "BE-MOBILE-TEST", token: "c".repeat(64) },
      });
    });
    await page.goto(language === "ne" ? "/ne/quotation" : "/quotation");
    const addCustom = page.getByRole("button", {
      name:
        language === "ne"
          ? "चाहिएको सामग्री भेटिएन"
          : "I cannot find my material",
      exact: true,
    });
    await touchTarget(addCustom);
    await addCustom.tap();
    const custom = page.locator(".custom-material");
    await custom
      .locator('[name="material"]')
      .fill("Replacement valve from photo");
    await custom.locator('[name="quantity"]').fill("2");
    await custom.locator('[name="unit"]').selectOption("pieces");
    await custom
      .locator('[name="specification"]')
      .fill("Please help identify the size");
    await custom
      .getByRole("button", {
        name: language === "ne" ? "सूचीमा थप्नुहोस्" : "Add to list",
        exact: true,
      })
      .tap();
    await expect(page.locator(".material-row")).toContainText(
      "Replacement valve",
    );
    await touchTarget(page.locator(".material-row .icon-btn"));
    await fits(page);
    await page.reload();
    await expect(page.locator(".material-row")).toContainText(
      "Replacement valve",
    );
    await page
      .locator('[name="requirements"]')
      .fill("Please check the attached list");
    await expect(page.locator(".mobile-assistance")).toBeHidden();
    await page.locator('[name="name"]').fill("Mobile test customer");
    await page.locator('[name="phone"]').fill("+12025550199");
    await expect(page.locator('[name="phone"]')).toHaveAttribute(
      "inputmode",
      "tel",
    );
    await page
      .locator('input[type="file"]')
      .setInputFiles({
        name: "mobile-list.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF-1.7 synthetic-mobile-test"),
      });
    await page.locator('[name="consent"]').check();
    await page.locator('.business-form button[type="submit"]').tap();
    await expect(page.locator(".receipt-code")).toHaveText("c".repeat(64));
    expect(submission).toContain("synthetic-mobile-test");
    expect(submission).toContain("Replacement valve from photo");
    await fits(page);
    await page.screenshot({
      path: `.qa/phone-${language}-confirmation.png`,
      fullPage: true,
    });
  });
}

test("phone catalog filters and quick view support touch without hovering", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/products");
  await page.getByRole("button", { name: "Filters", exact: true }).tap();
  const filters = page.locator(".filter-open");
  await expect(filters).toBeVisible();
  await filters.getByLabel("Brand", { exact: true }).selectOption("Shivam");
  await filters
    .getByRole("button", { name: "Close filters", exact: true })
    .tap();
  await expect(page.locator(".product-card")).toHaveCount(2);
  await page.getByRole("button", { name: "Filters", exact: true }).tap();
  await filters.getByLabel("Brand", { exact: true }).selectOption("");
  await filters
    .getByRole("button", { name: "Close filters", exact: true })
    .tap();
  await page.getByLabel("Search catalog").fill("CPVC Tee");
  const trigger = page
    .locator(".product-card")
    .first()
    .getByRole("button", { name: /Quick view/ });
  await expect(trigger).toHaveCSS("opacity", "1");
  await trigger.tap();
  const dialog = page.getByRole("dialog", { name: "Material quick view" });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Quick view quantity").fill("3");
  await dialog
    .getByRole("button", { name: "Add to my list", exact: true })
    .tap();
  await expect(dialog).toBeHidden();
  await page.locator('.mobile-assistance a[href="/quotation"]').tap();
  await expect(page.locator('.material-row input[type="number"]')).toHaveValue(
    "3",
  );
  await touchTarget(page.locator(".material-row .icon-btn"));
  await page.locator(".material-row .icon-btn").tap();
  await expect(page.locator(".material-row")).toHaveCount(0);
  await fits(page);
});

test("phone calculators update and fields keep readable text when editing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/tools");
  const steel = page.locator("#steel");
  const before = await steel.locator(".calc-output strong").textContent();
  await steel.getByLabel("Number of rods").fill("20");
  await expect(steel.locator(".calc-output strong")).not.toHaveText(before!);
  expect(
    await steel
      .getByLabel("Number of rods")
      .evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
  ).toBeGreaterThanOrEqual(16);
  await expect(page.locator(".mobile-assistance")).toBeHidden();
  await steel.locator("h2").tap();
  await expect(page.locator(".mobile-assistance")).toBeVisible();
  await fits(page);
});

test("phone owner workspace supports horizontal tabs and form entry", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.route("**/api/staff/session", (route) =>
    route.fulfill({
      json: {
        staff: {
          user_id: "10000000-0000-4000-8000-000000000001",
          name: "Test owner",
          role: "owner",
        },
      },
    }),
  );
  await page.route("**/api/staff/inquiries", (route) =>
    route.fulfill({ json: { inquiries: [], notificationConfigured: false } }),
  );
  await page.route("**/api/staff/settings", (route) =>
    route.fulfill({ json: { settings: defaultBusinessSettings } }),
  );
  await page.goto("/admin");
  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.tap();
  await expect(page.getByLabel("Business name", { exact: true })).toBeVisible();
  await page
    .getByLabel("Business name", { exact: true })
    .fill("Mobile business draft");
  await expect(page.locator(".mobile-assistance")).toBeHidden();
  await fits(page);
  await page.getByRole("button", { name: "Inquiries", exact: true }).tap();
  await page
    .getByRole("button", { name: "Phone / walk-in inquiry", exact: true })
    .tap();
  await page.getByLabel("Customer name / identifier").fill("Phone test");
  await page.getByLabel("Materials needed").fill("Cement and pipes");
  await fits(page);
});
