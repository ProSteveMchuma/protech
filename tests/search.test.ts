import assert from "node:assert/strict";
import test from "node:test";
import { products } from "../lib/printshop/catalog.ts";
import { shelfKes } from "../lib/printshop/pricing.ts";
import { matchPages, parsePriceIntent, searchProducts } from "../lib/printshop/search.ts";

const top = (query: string) => searchProducts(query, products, shelfKes).hits[0]?.product.slug ?? "";

test("finds products by what customers call them", () => {
  assert.match(top("thermos"), /thermal|flask|tumbler/);
  assert.match(top("powerbank"), /power-bank/);
  assert.match(top("keychain"), /keyholder/);
  assert.equal(top("roll up"), "roll-up-banner-printing");
  assert.equal(top("diary"), "branded-2027-diary");
});

test("forgives spelling mistakes and half-typed words", () => {
  assert.equal(top("busines card"), "business-cards-printing");
  assert.match(top("stanly"), /stanley/);
  assert.match(top("umbrela"), /umbrella/);
  assert.match(top("flas"), /flask/);
});

test("item codes from the catalogue PDF go to that item", () => {
  assert.equal(top("PP-GS-04"), "pp-gs-04-executive-set-gf030");
  assert.equal(top("pp gs 4"), "pp-gs-04-executive-set-gf030");
});

test("understands a budget", () => {
  assert.deepEqual(parsePriceIntent("flask under 1,500"), { maxKes: 1500 });
  assert.deepEqual(parsePriceIntent("gift sets above 5k"), { minKes: 5000 });
  const hits = searchProducts("flask under 1500", products, shelfKes).hits;
  assert.ok(hits.length > 0);
  assert.ok(hits.every((hit) => (shelfKes(hit.product) ?? Infinity) <= 1500));
});

test("suggests site pages for diaries and gifts", () => {
  assert.ok(matchPages("diaries").some((page) => page.href === "/diaries"));
  assert.ok(matchPages("gift ideas").some((page) => page.href === "/corporate-gifts"));
});
