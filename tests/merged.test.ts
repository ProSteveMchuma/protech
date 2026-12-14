import assert from "node:assert/strict";
import test from "node:test";
import { productBySlug, products } from "../lib/printshop/catalog.ts";
import { mergedSlugs, renamedSlugs, retiredSlugs } from "../lib/printshop/merged.ts";

test("merged products point at a real gift and are gone from the shelf", () => {
  for (const [from, to] of Object.entries(mergedSlugs)) {
    assert.ok(products.some((product) => product.slug === to && product.group === "corporate-gifts"), to);
    assert.ok(!products.some((product) => product.slug === from), from);
    assert.equal(productBySlug(from)?.slug, to);
  }
  for (const slug of Object.keys(retiredSlugs)) assert.ok(!products.some((product) => product.slug === slug), slug);
});

test("no two products share a slug or a title", () => {
  const slugs = products.map((product) => product.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  const titles = products.map((product) => product.title.toLowerCase());
  assert.equal(new Set(titles).size, titles.length);
});

test("renamed products resolve to their new slug", () => {
  for (const [from, to] of Object.entries(renamedSlugs)) {
    assert.ok(products.some((product) => product.slug === to), to);
    assert.equal(productBySlug(from)?.slug, to);
  }
});
