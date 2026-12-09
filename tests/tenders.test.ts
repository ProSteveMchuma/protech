import assert from "node:assert/strict";
import test from "node:test";
import { planTender, TENDER_COMFORT_DAYS } from "../lib/printshop/tenders.ts";

const today = new Date(2026, 11, 9);
const plus = (days: number) => new Date(2026, 11, 9 + days);

test("a comfortable deadline keeps the full schedule", () => {
  const plan = planTender(plus(21), today);
  assert.equal(plan.status, "comfortable");
  assert.equal(plan.daysLeft, 21);
  assert.equal(plan.steps[0].date.getDate(), plus(21 - TENDER_COMFORT_DAYS).getDate());
  assert.ok(plan.steps.every((step) => !step.past));
});

test("a tight deadline squeezes steps but never into the past", () => {
  const plan = planTender(plus(5), today);
  assert.equal(plan.status, "tight");
  assert.ok(plan.steps.every((step) => !step.past));
  for (let i = 1; i < plan.steps.length; i++) assert.ok(plan.steps[i].date >= plan.steps[i - 1].date);
});

test("rush and closed are flagged", () => {
  assert.equal(planTender(plus(2), today).status, "rush");
  assert.equal(planTender(plus(-1), today).status, "closed");
});
