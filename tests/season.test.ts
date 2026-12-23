import assert from "node:assert/strict";
import test from "node:test";
import { isFestive } from "../lib/season.ts";

test("the Christmas theme runs 1 December to 6 January in Nairobi", () => {
  assert.equal(isFestive(new Date("2026-11-30T20:59:00Z")), false);
  assert.equal(isFestive(new Date("2026-11-30T21:00:00Z")), true); // midnight 1 Dec in Nairobi
  assert.equal(isFestive(new Date("2026-12-25T09:00:00Z")), true);
  assert.equal(isFestive(new Date("2027-01-06T20:00:00Z")), true);
  assert.equal(isFestive(new Date("2027-01-06T21:00:00Z")), false);
  assert.equal(isFestive(new Date("2027-07-01T09:00:00Z")), false);
});
