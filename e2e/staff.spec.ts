import { test, expect, type Page } from "@playwright/test";
import type { InquiryRecord, QuoteRecord } from "../src/lib/business-records";
const staff = {
  user_id: "10000000-0000-4000-8000-000000000001",
  name: "Test owner",
  role: "owner",
};
function lead(): InquiryRecord {
  return {
    id: "20000000-0000-4000-8000-000000000001",
    reference: "BE-TEST-LEAD",
    status: "new",
    requirements: "20 cement bags",
    project_location: "Test site",
    notes: "",
    delivery: "Discuss collection",
    source: "phone",
    campaign: "",
    created_at: "2026-11-24T10:00:00Z",
    updated_at: "2026-11-24T10:00:00Z",
    first_response_at: null,
    lost_reason: "",
    customer: {
      id: "30000000-0000-4000-8000-000000000001",
      name: "Test contractor",
      phone: "+9779800000001",
      customer_type: "contractor",
      location: "Test site",
      notes: "",
      marketing_consent: false,
      active: true,
      last_interaction: "2026-11-24T10:00:00Z",
      preferred_contact: "phone",
    },
    items: [
      {
        name: "Cement",
        quantity: 20,
        unit: "bags",
        specification: "Confirm brand",
      },
    ],
    attachments: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        name: "test-list.pdf",
        bytes: 1000,
      },
    ],
    history: [{ status: "new", note: "", created_at: "2026-11-24T10:00:00Z" }],
    followups: [],
    quotation: null,
  };
}
async function workspace(page: Page, records: InquiryRecord[], role = "owner") {
  await page.route("**/api/staff/session", (route) =>
    route.fulfill({ json: { staff: { ...staff, role } } }),
  );
  await page.route("**/api/staff/inquiries", (route) =>
    route.fulfill({
      json: { inquiries: records, notificationConfigured: false },
    }),
  );
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Today at Bangalamukhi" }),
  ).toBeVisible();
}
test("staff can record phone/walk-in requirements with no mandatory phone number", async ({
  page,
}) => {
  const records: InquiryRecord[] = [];
  await workspace(page, records);
  let saved: Record<string, unknown> = {};
  await page.route("**/api/staff/inquiries", async (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({
        json: { inquiries: records, notificationConfigured: false },
      });
    saved = route.request().postDataJSON();
    const r = lead();
    r.customer.name = String(saved.name);
    records.push(r);
    await route.fulfill({ status: 201, json: { reference: r.reference } });
  });
  await page.getByRole("button", { name: "Phone / walk-in inquiry" }).click();
  await page.getByLabel("Customer name / identifier").fill("Walk-in homeowner");
  await page
    .getByLabel("Materials needed")
    .fill("Cement and a replacement fitting");
  await page.getByRole("button", { name: "Save inquiry", exact: true }).click();
  await expect(page.locator(".inquiry-list-row")).toContainText(
    "Walk-in homeowner",
  );
  expect(saved.phone).toBe("");
  expect((saved.attribution as { source: string }).source).toBe("shop");
});
test("staff can update status and schedule follow-up; quotation edits send authoritative line data", async ({
  page,
}) => {
  const r = lead();
  await workspace(page, [r]);
  let quotePayload: Record<string, unknown> | null = null;
  await page.route(`**/api/staff/inquiries/${r.id}`, async (route) => {
    const body = route.request().postDataJSON();
    if (body.action === "update") {
      r.status = body.status;
      r.updated_at = "2026-11-24T11:00:00Z";
      r.followups.push({
        id: "task",
        due_at: body.due,
        note: body.note,
        done: false,
      });
      r.history.push({
        status: body.status,
        note: body.note,
        created_at: r.updated_at,
      });
    } else if (body.action === "quote") {
      quotePayload = body.quote;
      r.quotation = {
        id: "q1",
        reference: "Q-TEST",
        version: 1,
        state: "issued",
        subtotal: 2000,
        discount: 100,
        transport: 150,
        tax: 0,
        tax_label: "",
        total: 2050,
        valid_until: "2099-12-31",
        terms: "Confirm delivery",
        notes: "",
        items: body.quote.items.map((i: Record<string, number | string>) => ({
          ...i,
          line_total: 2000,
          position: 0,
        })),
        revisions: [{ version: 1, created_at: r.updated_at }],
      } as QuoteRecord;
      r.status = "quoted";
    }
    return route.fulfill({ json: { ok: true } });
  });
  await page.locator(".inquiry-list-row").click();
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("contacted");
  await page
    .getByLabel("Internal note", { exact: true })
    .fill("Call after reviewing list");
  await page.locator('input[type="datetime-local"]').fill("2099-01-01T10:00");
  await page.getByRole("button", { name: "Save update" }).click();
  await expect(page.locator(".followup-list")).toContainText(
    "Call after reviewing list",
  );
  await page.getByRole("button", { name: "Quotation", exact: true }).click();
  await page.getByLabel("Unit price (NPR)").fill("100");
  await page.getByLabel("Discount (NPR)").fill("100");
  await page.getByLabel("Customer transport charge (NPR)").fill("150");
  await page.getByLabel("Valid until", { exact: true }).fill("2099-12-31");
  await page
    .getByRole("combobox", { name: "Save as", exact: true })
    .selectOption("issued");
  await expect(page.locator(".quote-total")).toContainText("2050.00");
  await page
    .getByRole("button", { name: "Save quotation", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Print / Save PDF" }),
  ).toBeVisible();
  expect(quotePayload).not.toBeNull();
  expect(quotePayload!.expectedVersion).toBe(0);
});
test("ordinary staff UI excludes owner settings, catalog and private costs", async ({
  page,
}) => {
  await workspace(page, [lead()], "staff");
  await expect(
    page.getByRole("button", { name: "Settings", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Catalog", exact: true }),
  ).toHaveCount(0);
  await page.locator(".inquiry-list-row").click();
  await expect(
    page.getByRole("button", { name: "Private costs", exact: true }),
  ).toHaveCount(0);
});
test("customer CSV is previewed and explicit import is required", async ({
  page,
}) => {
  await workspace(page, []);
  let writes = 0;
  await page.route("**/api/staff/customers", (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({ json: { customers: [] } });
    const body = route.request().postDataJSON();
    if (body.preview)
      return route.fulfill({
        json: { customers: body.customers, count: body.customers.length },
      });
    writes++;
    return route.fulfill({ status: 201, json: { created: 1 } });
  });
  await page.getByRole("button", { name: "Customers", exact: true }).click();
  await page.locator(".csv-import summary").click();
  await page.getByLabel("Customer CSV file").setInputFiles({
    name: "customers.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(
      "name,phone,customer_type\nTest Builder,9800000001,contractor",
    ),
  });
  await expect(page.locator(".csv-import table")).toContainText("Test Builder");
  expect(writes).toBe(0);
  await page.getByRole("button", { name: /Import reviewed customers/ }).click();
  expect(writes).toBe(1);
});
test("owner generates a campaign QR card locally without a paid external API", async ({
  page,
}) => {
  await workspace(page, []);
  await page.route("**/api/staff/analytics", (route) =>
    route.fulfill({ json: { campaigns: [], events: [], costs: [] } }),
  );
  await page
    .getByRole("button", { name: "Outreach tools", exact: true })
    .click();
  await page
    .getByLabel("Campaign name (no customer details)")
    .fill("contractor-test");
  await page
    .getByRole("button", { name: "Create QR card", exact: true })
    .click();
  await expect(page.locator(".marketing-print-card img")).toHaveAttribute(
    "src",
    /^data:image\/png/,
  );
  await expect(page.locator(".marketing-print-card")).toContainText(
    "utm_campaign=contractor-test",
  );
});
