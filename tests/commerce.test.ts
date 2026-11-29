import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validQuantity,
  validateOffer,
  transitionQuote,
} from "../src/lib/commerce";
import {
  steelWeight,
  tankCapacity,
  budgetEstimate,
} from "../src/lib/calculators";
import { products } from "../src/lib/products";
import type { Quotation, QuoteLine } from "../src/lib/types";
const lines: QuoteLine[] = [
  {
    productId: "p1",
    name: "Steel",
    price: 105,
    quantity: 1000,
    unit: "kg",
    variant: "12mm",
  },
];
const quote: Quotation = {
  id: "BE-TEST",
  created: new Date().toISOString(),
  items: lines,
  originalTotal: 105000,
  offeredTotal: 101000,
  status: "pending",
  customer: "Test customer",
  phone: "0000000000",
  address: "Demo delivery location",
  notes: "",
  history: [],
};
test("catalog has at least 40 complete, unique products", () => {
  assert.ok(products.length >= 40);
  assert.equal(new Set(products.map((p) => p.slug)).size, products.length);
  assert.ok(
    products.every(
      (p) =>
        p.price > 0 &&
        p.variants.length &&
        p.image &&
        p.updated &&
        Object.keys(p.specifications).length >= 4,
    ),
  );
});
test("quantity rules reject nonfinite, negative, excessive and fractional piece counts", () => {
  for (const q of [0, -1, Infinity, NaN, 100001])
    assert.equal(validQuantity(q, "kg"), false);
  assert.equal(validQuantity(1.5, "bag"), false);
  assert.equal(validQuantity(1.25, "kg"), true);
  assert.equal(validQuantity(1.234, "meter"), false);
});
test("valid offer and potential totals match the business example", () => {
  assert.equal(validateOffer(lines, 101000), null);
  assert.equal(quote.originalTotal - quote.offeredTotal, 4000);
});
test("offers must be within realistic bounds and have valid lines", () => {
  assert.ok(validateOffer(lines, 1000));
  assert.ok(validateOffer(lines, 105001));
  assert.ok(validateOffer(lines, NaN));
  assert.ok(validateOffer([], 100));
  assert.ok(validateOffer([{ ...lines[0], quantity: -1 }], 100));
});
test("supplier can counter and customer acceptance confirms quotation", () => {
  const counter = transitionQuote(quote, "counter", 103000);
  assert.equal(counter.status, "countered");
  assert.equal(counter.counterTotal, 103000);
  const accepted = transitionQuote(counter, "customer-accept");
  assert.equal(accepted.status, "confirmed");
  assert.equal(accepted.history.length, 2);
  assert.throws(() => transitionQuote(accepted, "accept"));
});
test("rejected offers and counters cannot be confirmed", () => {
  const rejected = transitionQuote(quote, "reject");
  assert.equal(rejected.status, "rejected");
  assert.throws(() => transitionQuote(rejected, "accept"));
  assert.throws(() => transitionQuote(quote, "customer-accept"));
  assert.throws(() => transitionQuote(quote, "counter", -1));
});
test("customer rejection preserves counter and audit history", () => {
  const q = transitionQuote(
    transitionQuote(quote, "counter", 102000),
    "customer-reject",
  );
  assert.equal(q.status, "rejected");
  assert.equal(q.counterTotal, 102000);
  assert.equal(q.history.length, 2);
});
test("steel weight uses diameter squared over 162 formula", () => {
  assert.ok(Math.abs(steelWeight(12, 12, 10) - 106.6666666667) < 0.0001);
});
test("tank capacities handle cylindrical and rectangular volumes", () => {
  assert.equal(tankCapacity("rectangle", 2, 1, 1.5), 3000);
  assert.ok(
    Math.abs(tankCapacity("cylinder", 2, 1, 1) - Math.PI * 1000) < 0.0001,
  );
});
test("budget includes floors and contingency", () => {
  assert.equal(budgetEstimate(1000, 3000, 2, 10), 6600000);
});
