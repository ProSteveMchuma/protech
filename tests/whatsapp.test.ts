import assert from "node:assert/strict";
import test from "node:test";
import { whatsappDisplay, whatsappHref, whatsappNumber } from "../lib/whatsapp.ts";

test("the shop WhatsApp number is the Nairobi desk", () => {
  const previous = process.env.WHATSAPP_NUMBER;
  delete process.env.WHATSAPP_NUMBER;
  assert.equal(whatsappNumber(), "254719584549");
  assert.equal(whatsappDisplay(), "0719 584 549");
  assert.equal(whatsappHref("Hello"), "https://wa.me/254719584549?text=Hello");
  if (previous === undefined) delete process.env.WHATSAPP_NUMBER;
  else process.env.WHATSAPP_NUMBER = previous;
});

test("the WhatsApp order message carries the product, spec, quantity, price and link", async () => {
  const { whatsappOrderText } = await import("../lib/whatsapp.ts");
  const text = whatsappOrderText({ title: "Business Cards", summary: "350gsm matt, double sided", quantity: 500, totalKes: 2400, url: "https://www.proinnovationtech.co.ke/product/business-cards-printing" });
  assert.match(text, /Business Cards/);
  assert.match(text, /Spec: 350gsm matt, double sided/);
  assert.match(text, /Quantity: 500/);
  assert.match(text, /KES 2,400/);
  assert.match(text, /\/product\/business-cards-printing$/);
  assert.doesNotMatch(whatsappOrderText({ title: "Mug", quantity: 1, totalKes: 350, url: "u" }), /Spec:/);
});
