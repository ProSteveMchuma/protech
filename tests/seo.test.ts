import assert from "node:assert/strict";
import test from "node:test";
import { products } from "../lib/printshop/catalog.ts";

test("product titles are tidy for search results", () => {
  for (const product of products) {
    assert.equal(product.title, product.title.trim().replace(/\s+/g, " "), `${product.slug} has stray spaces`);
    assert.doesNotMatch(product.title, /\bprinting\b/, `${product.slug} has a lowercase "printing"`);
  }
});

test("product slugs are unique", () => {
  assert.equal(new Set(products.map((product) => product.slug)).size, products.length);
});

test("every town page features real products and a unique slug", async () => {
  const { towns } = await import("../lib/printshop/towns.ts");
  const { productBySlug } = await import("../lib/printshop/catalog.ts");
  assert.equal(new Set(towns.map((town) => town.slug)).size, towns.length);
  for (const town of towns) {
    assert.ok(town.featured.length >= 4, `${town.slug} needs at least 4 featured products`);
    for (const slug of town.featured) assert.ok(productBySlug(slug), `${town.slug} features unknown product ${slug}`);
  }
});

test("town delivery lines use the published fees", async () => {
  const { townDeliveryLine } = await import("../lib/printshop/towns.ts");
  assert.match(townDeliveryLine({ slug: "nairobi" }), /KES 400/);
  assert.match(townDeliveryLine({ slug: "mombasa" }), /KES 850/);
});

test("every solution page lists real products and has FAQs", async () => {
  const { solutions } = await import("../lib/printshop/solutions.ts");
  const { productBySlug } = await import("../lib/printshop/catalog.ts");
  assert.equal(new Set(solutions.map((solution) => solution.slug)).size, solutions.length);
  for (const solution of solutions) {
    assert.ok(solution.seoTitle.length <= 60, `${solution.slug} title is too long for search results`);
    assert.ok(solution.description.length <= 170, `${solution.slug} description is too long`);
    assert.ok(solution.faqs.length >= 3, `${solution.slug} needs FAQs`);
    for (const slug of solution.products) assert.ok(productBySlug(slug), `${solution.slug} lists unknown product ${slug}`);
  }
});

test("product search titles fit Google's title width", async () => {
  const { productSeoTitle } = await import("../lib/printshop/seo-title.ts");
  for (const product of products) {
    const title = `${productSeoTitle(product)} | ProPrint`;
    // About 65 characters is what Google shows before cutting the title off.
    assert.ok(title.length <= 70, `${product.slug}: ${title} (${title.length})`);
    assert.doesNotMatch(title, /\([^)]*,/, `${product.slug} keeps bracketed contents in its search title`);
  }
});
