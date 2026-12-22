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

test("case, hyphens and spacing never change what search finds", async () => {
  const { searchProducts } = await import("../lib/printshop/search.ts");
  const { products } = await import("../lib/printshop/catalog.ts");
  const top = (query: string) => searchProducts(query, products, () => 500).hits.map((hit) => hit.product.slug);
  const same = (...queries: string[]) => {
    const [first, ...rest] = queries.map(top);
    assert.ok(first.length > 0, queries[0]);
    for (const [i, hits] of rest.entries()) assert.deepEqual([...hits].sort(), [...first].sort(), queries[i + 1]);
  };
  same("Kamba Nation", "KAMBA NATION", "kambanation", "Kamba-Nation");
  same("t shirt", "T-SHIRT", "tshirt");
  same("business cards", "BusinessCards", "businesscards");
  same("gift set", "giftset", "GIFT SET");
  same("mouse pad", "mousepad");
  same("flash drive", "flashdrive");
  same("thermal flask", "ThermalFlask");
  same("water bottle", "waterbottle");
  same("note book", "notebook");
  same("a5 notebook", "a5notebook");
  assert.ok(top("kambanation").every((slug) => slug.startsWith("kn-")));
});

test("joining words does not make loose matches", async () => {
  const { searchProducts } = await import("../lib/printshop/search.ts");
  const { products } = await import("../lib/printshop/catalog.ts");
  const hits = searchProducts("keyholder", products, () => 500).hits.map((hit) => hit.product.title.toLowerCase());
  assert.ok(hits.length > 0 && hits.every((title) => /key/.test(title)), hits.join(", "));
});
