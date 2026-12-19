import assert from "node:assert/strict";
import test from "node:test";
import { allGiftShelves, budgetShelves, giftShelf, isNewGift, mixCategories, sortGifts } from "../lib/printshop/gift-shelves.ts";
import { giftCategories, gifts } from "../lib/printshop/gifts.ts";

test("every shelf has gifts and a slug that is not shared", () => {
  const shelves = allGiftShelves();
  assert.equal(new Set(shelves.map((shelf) => shelf.slug)).size, shelves.length);
  for (const shelf of shelves) assert.ok(shelf.items.length > 0, shelf.slug);
});

test("budget shelves cover every gift exactly once", () => {
  const counted = budgetShelves.map((band) => gifts.filter(band.test).length).reduce((a, b) => a + b, 0);
  assert.equal(counted, gifts.length);
});

test("each budget shelf stays inside its price band", () => {
  for (const gift of giftShelf("under-1000")!.items) assert.ok(gift.priceKes < 1000);
  for (const gift of giftShelf("vip-5000-plus")!.items) assert.ok(gift.priceKes >= 5000);
});

test("mixed shelves open with different categories and lose nothing", () => {
  const items = giftShelf("under-1000")!.items;
  assert.notEqual(items[0].category, items[1].category);
  assert.equal(mixCategories(gifts).length, gifts.length);
});

test("category shelves match the catalogue's categories", () => {
  for (const category of giftCategories) {
    const shelf = giftShelf(category.slug);
    if (shelf) assert.ok(shelf.items.every((gift) => gift.category === category.slug));
  }
});

test("new-in holds the supplier additions and not the older range", () => {
  assert.ok(isNewGift(gifts.find((gift) => gift.code === "PP-NB-02")!));
  assert.ok(!isNewGift(gifts.find((gift) => gift.code === "PP-NB-01")!));
  assert.ok(!isNewGift(gifts.find((gift) => gift.code === "PP-GS-16")!));
});

test("price sorts run both ways", () => {
  const up = sortGifts(gifts, "price-asc");
  const down = sortGifts(gifts, "price-desc");
  assert.ok(up[0].priceKes <= up[up.length - 1].priceKes);
  assert.ok(down[0].priceKes >= down[down.length - 1].priceKes);
});

test("each occasion has a cover photo of its own", () => {
  const covers = allGiftShelves().filter((shelf) => shelf.kind === "occasion").map((shelf) => shelf.cover?.code);
  assert.ok(covers.every(Boolean));
  assert.equal(new Set(covers).size, covers.length);
});
