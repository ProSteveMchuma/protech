import assert from "node:assert/strict";
import test from "node:test";
import { statusChangeAllowed } from "../lib/order-desk.ts";
import { orderReference, trackingSteps } from "../lib/order-tracking.ts";

const at = (h: number) => new Date(Date.UTC(2026, 11, 10, h)).toISOString();

test("delivery orders show five steps with the current one highlighted", () => {
  const steps = trackingSteps({ status: "printing", fulfillment: "delivery", createdAt: at(6), statusHistory: [{ status: "received", at: at(6) }, { status: "confirmed", at: at(7) }, { status: "printing", at: at(8) }] });
  assert.deepEqual(steps.map((step) => step.state), ["done", "done", "current", "todo", "todo"]);
  assert.equal(steps[3].title, "Out for delivery");
  assert.equal(steps[2].at, at(8));
  assert.equal(steps[3].at, undefined);
});

test("collection orders end with ready and collected", () => {
  const steps = trackingSteps({ status: "delivered", fulfillment: "pickup", createdAt: at(6), statusHistory: [] });
  assert.equal(steps[3].title, "Ready to collect");
  assert.equal(steps[4].title, "Collected");
  assert.ok(steps.every((step) => step.state === "done"));
});

test("delivered only follows dispatch, or ready for collection", () => {
  const base = { payment: { state: "confirmed" }, lines: [{ fileState: "accepted" }] };
  assert.ok(statusChangeAllowed({ ...base, status: "printing", fulfillment: "delivery" }, "delivered"));
  assert.equal(statusChangeAllowed({ ...base, status: "dispatched", fulfillment: "delivery" }, "delivered"), null);
  assert.equal(statusChangeAllowed({ ...base, status: "ready", fulfillment: "pickup" }, "delivered"), null);
});

test("order reference is short and upper case", () => {
  assert.equal(orderReference("3d34c4f4-1323-409e-9e85-1d9d2da18280"), "PP-3D34C4F4");
});
