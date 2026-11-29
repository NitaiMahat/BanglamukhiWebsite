import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateInquiry,
  validateQuote,
  quoteTotals,
  contribution,
  phoneNumber,
  attributionFrom,
} from "../src/lib/business-domain";
import { validateUpload } from "../src/lib/upload-validation";
import { parseCustomerCSV } from "../src/lib/customer-csv";
import { verifiedPrice } from "../src/lib/public-pricing";
import { products } from "../src/lib/products";
const inquiry = {
  name: "Test Builder",
  phone: "9841233821",
  requirements: "Please quote cement",
  consent: true,
  items: [],
  attribution: { source: "qr", campaign: "cards" },
};
test("public intake requires contact consent and requirements, but accepts unknown quantities", () => {
  assert.equal(validateInquiry(inquiry).phone, "+9779841233821");
  assert.equal(phoneNumber("९८४१२३३८२१"), "+9779841233821");
  assert.throws(() => validateInquiry({ ...inquiry, consent: false }));
  assert.throws(() =>
    validateInquiry({ ...inquiry, requirements: "", items: [] }),
  );
  assert.equal(
    validateInquiry({
      ...inquiry,
      requirements: "",
      items: [
        {
          name: "Unknown fitting",
          quantity: null,
          unit: "pieces",
          specification: "Please help identify",
        },
      ],
    }).items[0].quantity,
    null,
  );
  assert.throws(() =>
    validateInquiry({
      ...inquiry,
      items: [
        { name: "cement", quantity: 1.5, unit: "bags", specification: "" },
      ],
    }),
  );
  assert.equal(
    validateInquiry({ ...inquiry, phone: "", consent: false }, true).phone,
    "",
  );
  assert.throws(() => validateInquiry({ ...inquiry, phone: "invalid" }));
});
test("quotation totals round lines, validate discounts and do not infer a tax rate", () => {
  const q = validateQuote({
    items: [
      {
        name: "Material",
        specification: "",
        quantity: 3,
        unit: "kg",
        price: 10.11,
      },
    ],
    discount: 1,
    transport: 5,
    tax: 0,
    taxLabel: "",
    validity: "2026-12-31",
    terms: "Confirm delivery",
    notes: "",
    state: "draft",
    expectedVersion: 0,
  });
  assert.deepEqual(quoteTotals(q), { subtotal: 30.33, total: 34.33 });
  assert.equal(
    contribution(q, { purchase: 20, transport: 3, handling: 2, other: 1 }),
    8.33,
  );
  assert.throws(() => validateQuote({ ...q, discount: 31 }));
  assert.throws(() => validateQuote({ ...q, tax: 1, taxLabel: "" }));
  assert.throws(() =>
    validateQuote({ ...q, items: [{ ...q.items[0], quantity: Infinity }] }),
  );
  assert.throws(() => validateQuote({ ...q, expectedVersion: -1 }));
});
test("upload validation checks bytes, claimed MIME and extension together", () => {
  const png = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0]);
  assert.equal(validateUpload("list.png", "image/png", png), "png");
  assert.equal(
    validateUpload(
      "list.pdf",
      "application/pdf",
      new TextEncoder().encode("%PDF-1.7"),
    ),
    "pdf",
  );
  assert.throws(() => validateUpload("list.pdf", "application/pdf", png));
  assert.throws(() =>
    validateUpload(
      "list.svg",
      "image/svg+xml",
      new TextEncoder().encode("<svg/>"),
    ),
  );
  assert.throws(() =>
    validateUpload("list.png", "image/png", new Uint8Array(3145729)),
  );
});
test("attribution respects explicit campaign tags and distinguishes QR from inferred Google traffic", () => {
  assert.deepEqual(
    attributionFrom(
      "https://example.com/quotation?utm_source=contractor_outreach&utm_medium=qr&utm_campaign=cards",
    ),
    { source: "qr", medium: "qr", campaign: "cards" },
  );
  assert.equal(
    attributionFrom("https://example.com", "https://www.google.com/").source,
    "google",
  );
  assert.equal(
    attributionFrom("https://example.com?utm_source=google_maps").source,
    "google_maps",
  );
});
test("CSV preview understands quoted commas/newlines and rejects invalid input", () => {
  const rows = parseCustomerCSV(
    'name,phone,notes\r\n"Test, Builder",9841233821,"first line\nsecond line"\r\n',
  );
  assert.equal(rows[0].name, "Test, Builder");
  assert.equal(rows[0].notes, "first line\nsecond line");
  assert.throws(() => parseCustomerCSV('name,phone\n"Unclosed,9841233821'));
  assert.throws(() => parseCustomerCSV("phone\n9841233821"));
});
test("sample catalog prices are never treated as verified public prices", () => {
  for (const p of products) assert.equal(verifiedPrice(p), false);
  assert.equal(
    verifiedPrice({
      ...products[0],
      pricingMode: "verified",
      priceVerified: true,
      price: 0,
    }),
    true,
  );
});
