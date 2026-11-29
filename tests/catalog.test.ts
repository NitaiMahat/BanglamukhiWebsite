import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { categories, products } from "../src/lib/products";
import { additionalCategories } from "../src/lib/expanded-catalog";
import { migrateCatalog, CATALOG_VERSION } from "../src/lib/catalog-migration";
import { validQuantity } from "../src/lib/commerce";
import { sampleImageFor } from "../src/lib/product-images";
test("reference categories are covered without excluded or duplicate categories", () => {
  assert.equal(categories.length, 50);
  assert.equal(additionalCategories.length, 44);
  assert.equal(products.length, 88);
  assert.equal(new Set(categories.map((c) => c.slug)).size, categories.length);
  assert.equal(
    new Set(categories.map((c) => c.name.toLowerCase())).size,
    categories.length,
  );
  assert.ok(
    categories.every(
      (c) =>
        !/(gharbanau interior|modular kitchen|home decor|doors.*windows.*fittings|lighting.*fixtures)/i.test(
          c.name,
        ),
    ),
  );
  for (const slug of [
    "aggregates",
    "bricks",
    "sand",
    "bathroom-products",
    "solar-water-heaters",
    "water-pumps",
    "paints",
    "tiles",
    "plywood",
    "electricals",
    "home-automation",
    "construction-services",
    "exclusive-offers",
  ])
    assert.ok(categories.some((c) => c.slug === slug));
});
test("every category has a demo product, a department and a local image", () => {
  for (const category of categories) {
    assert.ok(category.group);
    assert.ok(
      products.some((p) => p.category === category.slug),
      category.slug,
    );
    assert.ok(
      existsSync(join(process.cwd(), "public", category.image)),
      category.image,
    );
  }
  assert.ok(
    products.every((p) => categories.some((c) => c.slug === p.category)),
  );
});
test("catalog migration adds new samples while preserving edits and deletions", () => {
  const original = products
    .filter((p) => !p.id.startsWith("catalog-"))
    .filter((p) => p.id !== "p2");
  const edited = original.map((p) =>
    p.id === "p1" ? { ...p, price: 111 } : p,
  );
  const migrated = migrateCatalog(edited, undefined);
  assert.equal(migrated.length, 87);
  assert.equal(migrated.find((p) => p.id === "p1")?.price, 111);
  assert.ok(!migrated.some((p) => p.id === "p2"));
  assert.equal(new Set(migrated.map((p) => p.id)).size, migrated.length);
  const deletedNew = migrated.filter((p) => p.id !== "catalog-bricks");
  assert.equal(migrateCatalog(deletedNew, CATALOG_VERSION), deletedNew);
});
test("new measured units allow fractional quantities and counted units remain whole", () => {
  for (const unit of ["cubic meter", "sq ft"]) {
    assert.equal(validQuantity(1.25, unit), true);
    assert.equal(validQuantity(1.234, unit), false);
  }
  for (const unit of ["set", "roll", "visit"])
    assert.equal(validQuantity(0.5, unit), false);
});

test("all sample products have local item-specific imagery with distinct fitting and tank types", () => {
  for (const product of products) {
    const image = sampleImageFor(product.id);
    assert.ok(image, product.name);
    assert.equal(image.kind, "photo", product.name);
    assert.ok(!image.src.endsWith(".svg"), product.name);
    assert.equal(product.image, image.src);
    assert.ok(image.alt.length > 10, product.name);
    assert.ok(existsSync(join(process.cwd(), "public", image.src)), image.src);
    assert.ok(!image.src.startsWith("/images/categories/"), product.name);
  }
  assert.notEqual(sampleImageFor("p34")?.src, sampleImageFor("p35")?.src);
  assert.notEqual(sampleImageFor("p35")?.src, sampleImageFor("p36")?.src);
  assert.notEqual(sampleImageFor("p24")?.src, sampleImageFor("p26")?.src);
  assert.notEqual(sampleImageFor("p8")?.src, sampleImageFor("p1")?.src);
});

test("version two image migration preserves edits, custom images and category deletions", () => {
  const legacy = products
    .filter((p) => p.id !== "catalog-bricks")
    .map((p) => ({
      ...p,
      image: categories.find((c) => c.slug === p.category)!.image,
    }));
  legacy.find((p) => p.id === "p1")!.price = 112;
  legacy.find((p) => p.id === "p2")!.image = "/custom-owner-photo.jpg";
  const migrated = migrateCatalog(legacy, 2);
  assert.equal(migrated.length, 87);
  assert.ok(!migrated.some((p) => p.id === "catalog-bricks"));
  assert.equal(migrated.find((p) => p.id === "p1")?.price, 112);
  assert.equal(
    migrated.find((p) => p.id === "p1")?.image,
    sampleImageFor("p1")?.src,
  );
  assert.equal(
    migrated.find((p) => p.id === "p2")?.image,
    "/custom-owner-photo.jpg",
  );
  const previousImages = products.map((p) => ({
    ...p,
    image: sampleImageFor(p.id)?.legacySrc ?? p.image,
  }));
  const fromVersionThree = migrateCatalog(previousImages, 3);
  assert.ok(
    fromVersionThree.every(
      (p) => p.image === products.find((current) => current.id === p.id)!.image,
    ),
  );
});
