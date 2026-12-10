import assert from "node:assert/strict";
import test from "node:test";
import { printTiers, quoteBulkPrint, quoteScan, quoteWebsite, scanRates, services, webPackages } from "../lib/printshop/services.ts";

// Estimated costs, kept here rather than in lib so they never reach the browser.
// Paper ~KES 1.10 a sheet, toner and wear ~0.9 (B/W) or ~6.5 (colour) a side; staff ~KES 1,000/hour.
const printCostPerSide = { bw: 2.2, colour: 8 };
const scanCostPerPage = { walkIn: 3, bulk: 2, large: 15 };
const webCost = { landing: 16_000, business: 29_000, shop: 62_000 };
const MIN_MARKUP = 1.4;

test("every bulk print tier earns at least 40% over cost", () => {
  for (const tier of printTiers) {
    assert.ok(tier.bw >= printCostPerSide.bw * MIN_MARKUP, `B/W from ${tier.from}`);
    assert.ok(tier.colour >= printCostPerSide.colour * MIN_MARKUP, `colour from ${tier.from}`);
  }
});

test("scanning and web packages earn at least 40% over cost", () => {
  assert.ok(scanRates.walkIn.perPageKes >= scanCostPerPage.walkIn * MIN_MARKUP);
  assert.ok(scanRates.bulk.perPageKes >= scanCostPerPage.bulk * MIN_MARKUP);
  assert.ok(scanRates.large.perPageKes >= scanCostPerPage.large * MIN_MARKUP);
  for (const pkg of webPackages) assert.ok(pkg.priceKes >= webCost[pkg.slug] * MIN_MARKUP, pkg.slug);
});

test("bulk print quote uses the tier for the whole job", () => {
  const small = quoteBulkPrint({ pages: 20, copies: 2, colour: "bw", duplex: false, finish: "none" });
  assert.equal(small.totalKes, 400);
  const big = quoteBulkPrint({ pages: 100, copies: 60, colour: "bw", duplex: true, finish: "staple" });
  assert.equal(big.sides, 6000);
  assert.equal(big.sheets, 3000);
  assert.equal(big.totalKes, 6000 * 3.5 + 60 * 10);
  assert.equal(quoteBulkPrint({ pages: 90, copies: 1, colour: "bw", duplex: false, finish: "none" }).next?.sidesToGo, 10);
});

test("scan quote switches to the bulk rate and waives pickup on big jobs", () => {
  assert.equal(quoteScan({ a4Pages: 200, largePages: 0, pickup: false }).totalKes, 2000);
  const bulk = quoteScan({ a4Pages: 6000, largePages: 10, pickup: true });
  assert.equal(bulk.a4Rate, 4);
  assert.equal(bulk.pickupKes, 0);
  assert.equal(bulk.totalKes, 6000 * 4 + 10 * 50);
});

test("website builder adds extras and a 60% deposit", () => {
  const quote = quoteWebsite("business", { pages: 2, logo: 1 }, true);
  assert.equal(quote.buildKes, 45_000 + 8_000 + 5_000);
  assert.equal(quote.depositKes, 34_800);
  assert.equal(quote.monthlyKes, 2_500);
});

test("every service lists a positive starting price", () => {
  for (const service of services) {
    if (service.slug === "tenders") assert.equal(service.fromKes, null);
    else assert.ok((service.fromKes ?? 0) > 0, service.slug);
  }
});
