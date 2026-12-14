import assert from "node:assert/strict";
import test from "node:test";
import { products } from "../lib/printshop/catalog.ts";
import { shelfOffer } from "../lib/printshop/pricing.ts";

// The catalogue's fromKes drives the price filter and SEO price range; the shelf price comes
// from the price book. Keep them in step so a filter never contradicts the card.
test("catalogue from-prices match the shelf price", () => {
  for (const product of products) {
    const offer = shelfOffer(product);
    if (!offer) continue;
    const unit = offer.totalKes / offer.quantity;
    const drift = Math.abs(unit - product.fromKes) / Math.max(1, unit);
    assert.ok(drift <= 0.15, `${product.slug}: catalogue ${product.fromKes}, shelf ${unit}`);
  }
});

test("no product sits in a category that does not describe it", () => {
  assert.ok(!products.some((product) => product.category === "Election Printing"));
});

test("a calendar search suggests the stationery shelf, where the calendar lives", async () => {
  const { matchCategories } = await import("../lib/printshop/search.ts");
  assert.equal(matchCategories("calendar")[0]?.slug, "stationery");
});
