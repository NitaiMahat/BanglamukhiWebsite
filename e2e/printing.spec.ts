import { test, expect } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, mkdirSync } from "node:fs";
import { QuoteSheet } from "../src/components/quote-sheet";
import { defaultBusinessSettings } from "../src/lib/business-settings";
import type { QuoteRecord } from "../src/lib/business-records";
test("the actual quotation template produces clean A4 PDFs in English and Nepali without private costs", async ({
  page,
}) => {
  const quote: QuoteRecord = {
    id: "test",
    reference: "Q-PRINT-TEST",
    version: 2,
    state: "issued",
    subtotal: 2000,
    discount: 100,
    transport: 150,
    tax: 0,
    tax_label: "",
    total: 2050,
    valid_until: "2099-12-31",
    terms: "Availability and payment require confirmation.",
    notes: "Test document only",
    items: [
      {
        name: "Test cement",
        specification: "Confirm brand",
        quantity: 20,
        unit: "bags",
        price: 100,
        line_total: 2000,
        position: 0,
      },
    ],
    revisions: [],
  };
  const css = readFileSync("src/app/business.css", "utf8");
  mkdirSync(".qa", { recursive: true });
  for (const language of ["en", "ne"] as const) {
    const sheet = renderToStaticMarkup(
      createElement(QuoteSheet, {
        quote,
        customer: "Test <script>customer</script>",
        business: defaultBusinessSettings,
        language,
        expired: false,
      }),
    );
    expect(sheet).not.toContain("<script>");
    expect(sheet).not.toContain("purchase_cost");
    expect(sheet).toContain("2050.00");
    await page.setContent(
      `<html lang="${language}"><head><meta charset="UTF-8"><style>${css}</style></head><body><header class="header">Public navigation</header><main id="main"><div class="quote-document-actions">Print controls</div>${sheet}</main><footer>Public footer</footer></body></html>`,
    );
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".header")).toBeHidden();
    await expect(page.locator(".quote-document-actions")).toBeHidden();
    await expect(page.locator("body>footer")).toBeHidden();
    await expect(page.locator(".quote-document footer")).toBeVisible();
    const pdf = await page.pdf({
      path: `.qa/quotation-${language}.pdf`,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(5000);
  }
});
