import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { merch, merchBySlug, merchSlug } from "../lib/printshop/merch.ts";
import { productBySlug, productsInGroup } from "../lib/printshop/catalog.ts";
import { defaultSpec, quoteProduct } from "../lib/printshop/pricing.ts";

test("every merch item is a shop product with its photos on disk", () => {
  assert.equal(productsInGroup("merchandise").length, merch.length);
  for (const item of merch) {
    assert.ok(productBySlug(merchSlug(item)), item.code);
    assert.equal(merchBySlug(merchSlug(item)), item);
    assert.ok(item.images.length > 0, item.code);
    for (const src of item.images) assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src);
  }
});

test("merch sells per piece at the listed price, whatever the size", () => {
  const hoodie = merch.find((item) => item.code === "KN-15")!;
  const product = productBySlug(merchSlug(hoodie))!;
  const spec = defaultSpec(product)!;
  assert.equal(quoteProduct(product, { ...spec, quantity: 1 })!.totalKes, hoodie.priceKes);
  assert.equal(quoteProduct(product, { ...spec, quantity: 3 })!.totalKes, hoodie.priceKes * 3);
});

test("the Kamba Nation range leaves out the promotional video service", () => {
  assert.ok(!merch.some((item) => /video/i.test(item.name)));
});
