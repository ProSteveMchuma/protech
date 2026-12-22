import assert from "node:assert/strict";
import test from "node:test";
import { merch } from "../lib/printshop/merch.ts";
import { productBySlug, products } from "../lib/printshop/catalog.ts";
import { gifts, giftSlug } from "../lib/printshop/gifts.ts";
import { productImage } from "../lib/printshop/images.ts";
import { interpretSearch } from "../lib/printshop/search.ts";
import { allowsRush, defaultSpec, deliveryFee, formatKes, priceModel, quoteProduct, shelfKes, shelfOffer, shippingFee } from "../lib/printshop/pricing.ts";

test("catalog has the full made-to-order range", () => {
  // 84 print products, less the 11 merged into gifts or retired (lib/printshop/merged.ts).
  assert.equal(products.length, 73 + gifts.length + merch.length);
  assert.ok(products.every((product) => product.slug && product.title && product.group));
  assert.equal(new Set(products.map((product) => product.slug)).size, products.length);
});

test("business cards use the published run prices", () => {
  const cards = productBySlug("business-cards-printing");
  assert.ok(cards);
  const single = defaultSpec(cards);
  assert.ok(single);
  assert.equal(quoteProduct(cards, { ...single, quantity: 100, group: "Printed Sides : Single-Sided" })?.totalKes, 1200);
  assert.equal(quoteProduct(cards, { ...single, quantity: 101, group: "Printed Sides : Single-Sided" })?.quantity, 200);
  assert.equal(quoteProduct(cards, { ...single, quantity: 101, group: "Printed Sides : Single-Sided" })?.totalKes, 2300);
  assert.equal(quoteProduct(cards, { ...single, quantity: 1000, group: "Printed Sides : Single-Sided" })?.totalKes, 7000);
  assert.equal(quoteProduct(cards, { ...single, quantity: 100, group: "Printed Sides : Double-Sided" })?.totalKes, 1400);
  const gloss = quoteProduct(cards, { ...single, quantity: 100, options: { Lamination: "Gloss" } });
  assert.equal(gloss?.totalKes, 1400);
  assert.equal(gloss?.job.finishing[0]?.per, "piece");
  assert.equal(shelfOffer(cards)?.quantity, 100);
  assert.equal(shelfKes(cards), 1200);
});

test("rush is a flat fee and delivery stays free above ten thousand", () => {
  const cards = productBySlug("business-cards-printing");
  assert.ok(cards);
  const spec = defaultSpec(cards);
  assert.ok(spec);
  assert.equal(quoteProduct(cards, { ...spec, quantity: 100, turnaround: "rush" })?.totalKes, 2700);
  assert.equal(deliveryFee(4000, "Nairobi"), 400);
  assert.equal(deliveryFee(4000, "Kisumu"), 850);
  assert.equal(deliveryFee(10000, "Mombasa"), 0);
  assert.equal(shippingFee(4000, "Nairobi", "pickup"), 0);
  assert.equal(shippingFee(4000, "Kisumu", "delivery"), 850);
  assert.equal(formatKes(8500), "KES 8,500");
});

test("banners, shirts and books price from their own rules", () => {
  const banner = productBySlug("banner-printing");
  const shirt = productBySlug("branded-t-shirt");
  const book = productBySlug("book-printing");
  assert.ok(banner && shirt && book);
  const bannerSpec = defaultSpec(banner);
  const shirtSpec = defaultSpec(shirt);
  const bookSpec = defaultSpec(book);
  assert.ok(bannerSpec && shirtSpec && bookSpec);
  assert.equal(quoteProduct(banner, { ...bannerSpec, width: 2, height: 1, quantity: 1 })?.totalKes, 1700);
  assert.equal(quoteProduct(banner, { ...bannerSpec, width: 1, height: 1, quantity: 1, options: { Finishing: "Add Eyelets/Grommets" } })?.totalKes, 950);
  assert.equal(quoteProduct(banner, { ...bannerSpec, width: 2, height: 1, quantity: 1, turnaround: "rush" })?.totalKes, 1700);
  assert.equal(allowsRush("banner-printing", { group: bannerSpec.group }), false);
  const cardSpec = defaultSpec(productBySlug("business-cards-printing")!);
  assert.equal(allowsRush("business-cards-printing", cardSpec!), true);
  assert.equal(quoteProduct(shirt, { ...shirtSpec, group: "Round Neck", quantity: 10 })?.totalKes, 7000);
  assert.equal(quoteProduct(book, { ...bookSpec, size: "A5 Size", quantity: 1, pages: 100, color: "color" })?.totalKes, 470);
  const spot = productBySlug("spot-uv-business-cards");
  assert.ok(spot);
  assert.equal(shelfOffer(spot)?.quantity, 200);
  assert.equal(shelfKes(spot), 11000);
  assert.equal(priceModel(book), "unit");
});

test("search opens a product with the quantity", () => {
  assert.deepEqual(interpretSearch("A5 flyers 500"), { slug: "flyers-printing", quantity: 500, hint: "A5" });
  assert.equal(interpretSearch("polo shirts 10")?.slug, "branded-t-shirt");
  assert.equal(interpretSearch("polo shirts 10")?.quantity, 10);
});

test("underspecified print jobs require a custom quote", () => {
  const slugs = [
    "bookmarks-printing",
    "reflective-sticker-printing",
    "brochure-printing",
    "2027-calendar-printing",
    "tent-cards-printing",
    "photo-printing-services",
  ];
  for (const slug of slugs) {
    const product = productBySlug(slug);
    assert.ok(product);
    assert.equal(priceModel(product), "quote");
    assert.equal(defaultSpec(product), null);
    assert.equal(
      quoteProduct(product, { slug, quantity: 1, turnaround: "standard", options: {}, attrs: {} }),
      null,
    );
    assert.equal(shelfOffer(product), null);
    assert.equal(shelfKes(product), null);
  }
});

test("package products exist in the catalogue", () => {
  const slugs = [
    "flyers-printing",
    "brochure-printing",
    "roll-up-banner-printing",
    "posters-printing",
    "business-cards-printing",
    "letterheads-printing",
    "envelopes-printing",
    "receipt-books-printing",
    "presentation-folders-printing",
    "branded-t-shirt",
    "branded-mugs",
    "nametags",
  ];
  assert.equal(slugs.filter((slug) => productBySlug(slug)).length, slugs.length);
});

test("shelf prices match the 2027 catalogue", () => {
  const expected: Record<string, number> = {
    "roll-up-banner-printing": 6000,
    "branded-t-shirt": 850,
    "letterheads-printing": 1500,
    "popup-banner-printing": 15000,
    "telescopic-banners-printing": 11000,
    "nametags": 180,
    "branded-caps": 400,
    "branded-2027-diary": 1150,
  };
  for (const [slug, kes] of Object.entries(expected)) {
    const product = productBySlug(slug);
    assert.ok(product, slug);
    assert.equal(shelfKes(product), kes, slug);
  }
});

test("every corporate gift is a priced shop product with its own photo", () => {
  for (const gift of gifts) {
    const product = productBySlug(giftSlug(gift));
    assert.ok(product, gift.code);
    assert.equal(product.group, "corporate-gifts");
    assert.equal(shelfKes(product), gift.priceKes, gift.code);
    assert.equal(productImage(product), gift.image, gift.code);
  }
});

test("homepage featured gifts all resolve to shop products", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  const list = source.match(/featuredGiftCodes = \[([\s\S]*?)\]/)?.[1] ?? "";
  const codes = [...list.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(codes.length, 10);
  for (const code of codes) {
    const gift = gifts.find((item) => item.code === code);
    assert.ok(gift && productBySlug(giftSlug(gift)), code);
  }
  assert.match(source, /productBySlug\("branded-2027-diary"\)/);
});

test("gifts sell from one piece at a flat price per piece", () => {
  const pen = gifts.find((gift) => gift.code === "PP-PN-06")!;
  const product = productBySlug(giftSlug(pen))!;
  const spec = defaultSpec(product)!;
  assert.equal(quoteProduct(product, { ...spec, quantity: 1 })!.totalKes, pen.priceKes);
  assert.equal(quoteProduct(product, { ...spec, quantity: 500 })!.totalKes, pen.priceKes * 500);
});
