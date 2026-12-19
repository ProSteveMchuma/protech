import assert from "node:assert/strict";
import test from "node:test";
import { merchantFeedXml, merchantItems } from "../lib/merchant-feed.ts";

test("the merchant feed lists every priced product once with a KES price, photo and link", () => {
  const items = merchantItems();
  assert.ok(items.length > 300);
  assert.equal(new Set(items.map((item) => item.id)).size, items.length);
  for (const item of items) {
    assert.match(item.price, /^\d+\.00 KES$/, item.id);
    assert.match(item.link, /^https:\/\/www\.proinnovationtech\.co\.ke\/product\//);
    assert.match(item.image, /^https:\/\//, item.id);
    assert.ok(!item.image.includes("storage.googleapis.com"), item.id);
    assert.ok(item.title.length <= 150 && item.description.length > 0, item.id);
  }
});

test("bulk products are listed as a pack with the quantity in the title", () => {
  const cards = merchantItems().find((item) => item.id === "business-cards-printing");
  assert.ok(cards);
  if (cards.multipack) assert.match(cards.title, /pcs$/);
});

test("the feed is well-formed RSS with escaped text", () => {
  const xml = merchantFeedXml();
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.equal((xml.match(/<item>/g) ?? []).length, merchantItems().length);
  assert.ok(!/&(?!amp;|lt;|gt;|quot;)/.test(xml));
});
