import assert from "node:assert/strict";
import test from "node:test";
import { extrasFor, firstCounter, floorPrice, maxDiscountPercent, negotiate, OFFER_EXTRAS, priceAllowed } from "../lib/printshop/negotiation.ts";
import { sameLines } from "../lib/printshop/price-lines.ts";

test("no negotiation below KES 20,000", () => {
  assert.equal(maxDiscountPercent(19_999), 0);
  const reply = negotiate(15_000, 10_000, 1);
  assert.equal(reply.decision, "not_eligible");
  assert.equal(reply.priceKes, 15_000);
});

test("discount bands are 5% from 20k and 8% from 100k", () => {
  assert.equal(maxDiscountPercent(20_000), 5);
  assert.equal(maxDiscountPercent(99_999), 5);
  assert.equal(maxDiscountPercent(100_000), 8);
  assert.equal(floorPrice(40_000), 38_000);
  assert.equal(floorPrice(200_000), 184_000);
});

test("the bot never goes below the floor, whatever the offer or round", () => {
  for (const subtotal of [20_000, 33_333, 57_850, 100_000, 250_000, 1_234_567]) {
    const floor = floorPrice(subtotal);
    assert.ok(floor >= subtotal * 0.92, `floor ${floor} for ${subtotal}`);
    for (const round of [0, 1, 2, 3, 9]) {
      for (const offer of [0, 1, subtotal * 0.5, floor - 1, floor, subtotal - 1, subtotal * 2]) {
        const reply = negotiate(subtotal, offer, round);
        assert.ok(reply.priceKes >= floor, `${subtotal} offer ${offer} round ${round} gave ${reply.priceKes}`);
        assert.ok(reply.priceKes <= subtotal);
        assert.equal(reply.discountKes, subtotal - reply.priceKes);
      }
    }
  }
});

test("rounds step down: halfway, then floor with extras, then final", () => {
  const subtotal = 50_000;
  const first = negotiate(subtotal, 30_000, 1);
  assert.equal(first.decision, "counter");
  assert.equal(first.priceKes, firstCounter(subtotal));
  assert.ok(first.priceKes > floorPrice(subtotal) && first.priceKes < subtotal);
  const second = negotiate(subtotal, 30_000, 2);
  assert.equal(second.priceKes, floorPrice(subtotal));
  assert.deepEqual(second.extras, [...OFFER_EXTRAS]);
  assert.equal(negotiate(subtotal, 30_000, 3).decision, "final");
});

test("a fair offer is accepted at the customer's own number", () => {
  const reply = negotiate(50_000, 49_000, 1);
  assert.equal(reply.decision, "accept");
  assert.equal(reply.priceKes, 49_000);
  assert.equal(negotiate(50_000, 60_000, 1).priceKes, 50_000);
});

test("the server only signs off prices inside the band", () => {
  assert.ok(priceAllowed(50_000, 47_500));
  assert.ok(priceAllowed(50_000, 50_000));
  assert.ok(!priceAllowed(50_000, 47_499));
  assert.ok(!priceAllowed(50_000, 50_001));
  assert.ok(!priceAllowed(15_000, 14_900));
  assert.deepEqual(extrasFor(50_000, floorPrice(50_000)), [...OFFER_EXTRAS]);
});

test("quote lines match regardless of order", () => {
  assert.ok(sameLines([{ slug: "a", quantity: 1 }, { slug: "b", quantity: 2 }], [{ slug: "b", quantity: 2 }, { slug: "a", quantity: 1 }]));
  assert.ok(!sameLines([{ slug: "a", quantity: 1 }], [{ slug: "a", quantity: 2 }]));
});
