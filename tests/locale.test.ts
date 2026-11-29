import { test } from "node:test";
import assert from "node:assert/strict";
import {
  detectLanguage,
  normalizeDigits,
  requestCountry,
} from "../src/lib/locale";
import { dateTime, matchesSearch, money, translate } from "../src/lib/i18n";
import { categories, products } from "../src/lib/products";
import { productMatcher } from "../src/lib/catalog-search";

test("Nepal country, Nepali browser language and both Nepal time-zone spellings select Nepali", () => {
  assert.equal(
    detectLanguage({
      country: "NP",
      languages: ["en-US"],
      timeZone: "America/Chicago",
    }),
    "ne",
  );
  assert.equal(detectLanguage({ country: "US", languages: ["ne-NP"] }), "ne");
  assert.equal(
    detectLanguage({ languages: ["en"], timeZone: "Asia/Kathmandu" }),
    "ne",
  );
  assert.equal(detectLanguage({ timeZone: "Asia/Katmandu" }), "ne");
  assert.equal(
    detectLanguage({
      country: "US",
      languages: ["en-US"],
      timeZone: "America/Chicago",
    }),
    "en",
  );
  assert.equal(detectLanguage({}), "en");
});

test("only valid hosting country hints are accepted", () => {
  assert.equal(
    requestCountry(new Headers({ "x-vercel-ip-country": "np" })),
    "NP",
  );
  assert.equal(requestCountry(new Headers({ "cf-ipcountry": "NP" })), "NP");
  assert.equal(requestCountry(new Headers({ "cf-ipcountry": "T1" })), null);
  assert.equal(requestCountry(new Headers({ "x-country": "NP" })), null);
});

test("the entire seeded catalog has translated names, descriptions, units, variants and specifications", () => {
  for (const category of categories) {
    for (const value of [
      category.name,
      category.short,
      category.text,
      category.group,
    ]) {
      assert.match(translate(value, "ne"), /[\u0900-\u097f]/, value);
    }
  }
  for (const product of products) {
    for (const value of [
      product.name,
      product.brand,
      product.description,
      product.unit,
      ...product.variants,
      ...Object.keys(product.specifications),
      ...Object.values(product.specifications),
    ]) {
      assert.match(
        translate(value, "ne"),
        /[\u0900-\u097f]/,
        `${product.id}: ${value}`,
      );
    }
  }
});

test("formatting and interpolation localize units and digits without changing catalog data", () => {
  assert.equal(
    translate("Quick view {v0}", "ne", { v0: products[0].name }),
    "पञ्चकन्या TMT रड १२ मि.मि. को छोटो विवरण",
  );
  assert.match(money(105000, "ne"), /^रु\. [०-९,]+$/);
  assert.match(
    translate("I would like to inquire about {v0}. ", "ne", {
      v0: products[0].name,
    }),
    /^म पञ्चकन्या/,
  );
  assert.match(dateTime("2026-11-18", "ne", true), /२०२६/);
  for (let month = 1; month <= 12; month++) {
    assert.doesNotMatch(
      dateTime(`2026-${String(month).padStart(2, "0")}-07`, "ne", true),
      /undefined|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/,
    );
  }
  assert.match(dateTime("2026-09-07", "ne", true), /सेप्टेम्बर/);
  assert.match(translate("Supplier counteroffer: NPR 102000", "ne"), /१०२०००/);
  assert.equal(products[0].unit, "kg");
  assert.equal(translate(" materials", "en"), " materials");
  assert.equal(translate(" ", "ne"), " ");
  assert.match(
    translate("Request BE-2026-AB12CD34: confirmed.", "ne"),
    /BE-2026-AB12CD34/,
  );
  assert.match(translate("12mm · 12m", "ne"), /१२ मि\.मि\.|१२मि\.मि\./);
});

test("search works with Nepali text, English text and either digit script", () => {
  const text = "Shivam OPC Cement 50kg";
  assert.ok(matchesSearch(text, "सिमेन्ट"));
  assert.ok(matchesSearch(text, "cement"));
  assert.ok(matchesSearch(text, "५०"));
  assert.ok(matchesSearch(text, "50"));
  assert.ok(!matchesSearch(text, "पम्प"));
  assert.equal(normalizeDigits("९८०१२३४५६७"), "9801234567");
});

test("catalog indexes search individual fields in both languages and refresh for edited products", () => {
  const product = products.find((p) => p.name === "Shivam OPC Cement 50kg")!;
  for (const query of ["शिवम् सिमेन्ट", "cement ५०", "Shivam 50", "सिमेन्ट"])
    assert.ok(productMatcher(query)(product), query);
  assert.ok(productMatcher("  ")(product));
  assert.ok(!productMatcher("पम्प")(product));
  const edited = {
    ...product,
    name: "Replacement sample item",
    description: "Changed item",
  };
  assert.ok(productMatcher("replacement")(edited));
  assert.ok(!productMatcher("replacement")(product));
});
