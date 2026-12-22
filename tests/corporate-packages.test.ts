import assert from "node:assert/strict";
import test from "node:test";
import { corporatePackages, PACKAGE_HEADCOUNTS, packageQuote } from "../lib/printshop/corporate-packages.ts";
import { productBySlug } from "../lib/printshop/catalog.ts";

test("every package line is a real product with a price at every headcount", () => {
  for (const pkg of corporatePackages) {
    for (const line of pkg.lines) assert.ok(productBySlug(line.slug), `${pkg.slug}: ${line.slug} is not in the shop`);
    for (const people of PACKAGE_HEADCOUNTS) assert.ok(packageQuote(pkg, people).totalKes > 0);
  }
});

test("packages cost exactly what the items cost separately, as in the catalogue", () => {
  const perPerson = (slug: string) => packageQuote(corporatePackages.find((pkg) => pkg.slug === slug)!, 20).perPersonKes;
  assert.equal(perPerson("new-year-desk-kit"), 1770);
  assert.equal(perPerson("staff-essentials-kit"), 1945);
  assert.equal(perPerson("onboarding-kit"), 3865);
  assert.equal(perPerson("team-wardrobe-pack"), 4200);
});

test("bigger teams never pay more per person", () => {
  for (const pkg of corporatePackages) {
    const rates = PACKAGE_HEADCOUNTS.map((people) => packageQuote(pkg, people).totalKes / people);
    for (let i = 1; i < rates.length; i++) assert.ok(rates[i] <= rates[i - 1], `${pkg.slug} gets dearer at ${PACKAGE_HEADCOUNTS[i]}`);
  }
});
