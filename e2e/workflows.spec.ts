import { test, expect, type Page } from "@playwright/test";
const steel = "/products/panchakanya-tmt-steel-rod-12mm";
async function connectedForm(page: Page) {
  await page.route("**/api/inquiries", async (route) => {
    if (route.request().method() === "GET")
      await route.fulfill({ json: { configured: true } });
    else await route.continue();
  });
}
async function fillRequest(page: Page) {
  await page.getByLabel("Your name", { exact: true }).fill("Test Homeowner");
  await page.getByLabel("Phone number", { exact: true }).fill("9841233821");
  await page.locator('[name="consent"]').check();
}
test("homepage prioritizes local contact and material lists without sample prices or supplier claims", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#hero-title")).toContainText("Our Commitment.");
  await expect(
    page
      .locator(".hero-actions")
      .getByRole("link", { name: "Request a quotation" }),
  ).toHaveAttribute("href", "/quotation");
  await expect(
    page.getByRole("link", { name: "Send a material list", exact: true }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    "partners with Panchakanya",
  );
  await expect(page.locator("main")).not.toContainText("Rs. 105");
  await expect(
    page.locator('a[href="tel:+9779841233821"]').first(),
  ).toBeAttached();
});
test("unconnected public form fails closed and staff access has no public demo gate", async ({
  page,
  request,
}) => {
  await page.goto("/quotation");
  await expect(
    page.getByText("Online requests are not connected yet.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Request a quotation", exact: true }),
  ).toBeDisabled();
  const denied = await request.post("/api/inquiries", {
    headers: { origin: "https://evil.example" },
    data: {},
  });
  expect(denied.status()).toBe(403);
  expect((await request.get("/api/staff/inquiries")).status()).toBe(401);
  expect((await request.get("/api/staff/customers")).status()).toBe(401);
  expect((await request.get("/api/staff/settings")).status()).toBe(401);
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Staff sign in" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Sign in", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Enter demo dashboard" }),
  ).toHaveCount(0);
  expect((await request.get("/demo/admin")).status()).toBe(404);
});
test("catalog supports bilingual search, brands, specification filtering and list persistence", async ({
  page,
}) => {
  await page.goto("/products");
  await page.getByLabel("Search catalog").fill("sariya 12");
  await expect(page.locator(".product-card").first()).toContainText("TMT");
  await expect(page.locator(".product-card").first()).toContainText(
    "Request current price",
  );
  await page.getByLabel("Search catalog").fill("");
  await page.getByLabel("Brand", { exact: true }).selectOption("Shivam");
  await expect(page.locator(".product-card")).toHaveCount(2);
  await page.getByLabel("Brand", { exact: true }).selectOption("");
  await page.getByLabel("Search catalog").fill("CPVC Tee");
  await page
    .locator(".product-card")
    .getByRole("button", { name: /Add .* to my list/ })
    .click();
  await page.goto("/quotation");
  await expect(page.locator(".material-row")).toContainText("CPVC Tee");
  await page.reload();
  await expect(page.locator(".material-row")).toContainText("CPVC Tee");
});
test("custom materials and specification drafts persist without storing customer contact data", async ({
  page,
}) => {
  await page.goto("/quotation");
  await page.getByRole("button", { name: "I cannot find my material" }).click();
  await page
    .getByLabel("Material name or description")
    .fill("Replacement valve from photo");
  await page
    .getByLabel("Size or other details")
    .fill("Need help identifying size");
  await page.getByRole("button", { name: "Add to list", exact: true }).click();
  await page
    .getByLabel("What materials do you need?")
    .fill("Please help identify a fitting");
  await page.getByLabel("Your name", { exact: true }).fill("Private Name");
  await page.reload();
  await expect(page.locator(".material-row")).toContainText(
    "Replacement valve",
  );
  await expect(page.getByLabel("What materials do you need?")).toHaveValue(
    "Please help identify a fitting",
  );
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue("");
  expect(
    await page.evaluate(() => localStorage.getItem("be-material-draft-v1")),
  ).not.toContain("Private Name");
});
test("successful submission sends attachment bytes and attribution; confirmation clears only material drafts", async ({
  page,
}) => {
  await connectedForm(page);
  let submitted = "";
  let calls = 0;
  await page.route("**/api/inquiries", async (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({ json: { configured: true } });
    calls++;
    submitted = route.request().postDataBuffer()!.toString();
    await route.fulfill({
      status: 201,
      json: { reference: "BE-2026-TEST", token: "a".repeat(64) },
    });
  });
  await page.goto("/quotation?utm_source=facebook&utm_campaign=local-builders");
  await page
    .getByLabel("What materials do you need?")
    .fill("Please quote cement and plumbing materials");
  await fillRequest(page);
  await page.locator('input[type="file"]').setInputFiles({
    name: "material-list.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7 test-material-bytes"),
  });
  await page
    .getByRole("button", { name: "Request a quotation", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Your request reached the shop." }),
  ).toBeVisible();
  expect(calls).toBe(1);
  expect(submitted).toContain("test-material-bytes");
  expect(submitted).toContain("local-builders");
  expect(submitted).toContain('"source":"facebook"');
  await expect(page.locator(".receipt-code")).toHaveText("a".repeat(64));
  expect(
    await page.evaluate(() => localStorage.getItem("be-material-draft-v1")),
  ).not.toContain("Test Homeowner");
});
test("failed submission keeps requirements and retry uses the same idempotency key", async ({
  page,
}) => {
  let attempt = 0;
  const keys: string[] = [];
  await page.route("**/api/inquiries", async (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({ json: { configured: true } });
    attempt++;
    const data = route.request().postDataBuffer()!.toString();
    keys.push(data.match(/name="idempotencyKey"\r\n\r\n([^\r]+)/)![1]);
    await new Promise((r) => setTimeout(r, 250));
    await route.fulfill({
      status: attempt === 1 ? 503 : 201,
      json:
        attempt === 1
          ? { error: "Database temporarily unavailable" }
          : { reference: "BE-RETRY", token: "b".repeat(64) },
    });
  });
  await page.goto("/quotation");
  await page
    .getByLabel("What materials do you need?")
    .fill("Cement for an extension");
  await fillRequest(page);
  await page
    .getByRole("button", { name: "Request a quotation", exact: true })
    .click();
  await expect(page.locator(".inquiry-form .form-error")).toContainText(
    "Database temporarily unavailable",
  );
  await expect(page.locator(".request-success")).toHaveCount(0);
  await expect(page.getByLabel("What materials do you need?")).toHaveValue(
    "Cement for an extension",
  );
  await page
    .getByRole("button", { name: "Request a quotation", exact: true })
    .click();
  await expect(page.locator(".request-success")).toBeVisible();
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
});
test("customer status lookup uses a private code and shows no customer contact data", async ({
  page,
}) => {
  await page.route("**/api/inquiries/status", (route) =>
    route.fulfill({
      json: {
        reference: "BE-TEST",
        status: "contacted",
        updated_at: "2026-11-24T12:00:00Z",
      },
    }),
  );
  await page.goto("/requests");
  await page.getByLabel("Inquiry reference", { exact: true }).fill("BE-TEST");
  await page.getByLabel("Private access code").fill("a".repeat(64));
  await page.getByRole("button", { name: "Check status", exact: true }).click();
  await expect(page.locator(".notice[role=status]")).toContainText("contacted");
});
test("SEO includes local business identity, verified phone, catalog and contractor routes", async ({
  request,
}) => {
  const home = await (await request.get("/")).text();
  expect(home).toContain('"@type":"HardwareStore"');
  expect(home).toContain('"telephone":"+9779841233821"');
  const product = await (await request.get(steel)).text();
  expect(product).toContain('"@type":"Product"');
  expect(product).not.toContain('"@type":"Offer"');
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/contractors");
  expect(sitemap).not.toContain("/admin");
  expect(sitemap).not.toContain("/q/");
  expect((await request.get("/products/not-a-real-product")).status()).toBe(
    404,
  );
});
test("customer and staff entry layouts fit phones through desktops in both languages", async ({
  page,
}) => {
  test.setTimeout(180000);
  for (const language of ["en", "ne"]) {
    await page.goto("/");
    await page.evaluate(
      (v) => localStorage.setItem("bangalamukhi-language-v1", v),
      language,
    );
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const path of [
        "/",
        "/products",
        "/quotation",
        "/contractors",
        "/contact",
        "/admin",
      ]) {
        await page.goto(path);
        await expect(page.locator("h1").first()).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          `${language} ${width} ${path}`,
        ).toBe(true);
      }
    }
  }
});
