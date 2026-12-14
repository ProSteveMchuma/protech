import assert from "node:assert/strict";
import test from "node:test";
import { productBySlug } from "../lib/printshop/catalog.ts";
import { finderNeeds, finderWho, kitReasons, recommendKit } from "../lib/printshop/finder.ts";
import { services } from "../lib/printshop/services.ts";

test("every finder answer gives a kit of real products and services", () => {
  for (const who of finderWho) {
    for (const need of finderNeeds) {
      const kit = recommendKit(who.key, need.key);
      assert.ok(kit.products.length >= 3, `${who.key}/${need.key}`);
      for (const slug of kit.products) {
        assert.ok(productBySlug(slug), `${who.key}/${need.key}: ${slug}`);
        assert.ok(kitReasons[slug], `no reason for ${slug}`);
      }
      for (const slug of kit.services) assert.ok(services.some((service) => service.slug === slug), slug);
      assert.equal(new Set(kit.products).size, kit.products.length);
    }
  }
});

test("a school starting term gets diaries and certificates", () => {
  const kit = recommendKit("school", "newyear");
  assert.ok(kit.products.includes("branded-2027-diary"));
  assert.ok(kit.products.includes("certificates-printing"));
});
