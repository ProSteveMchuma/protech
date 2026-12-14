import assert from "node:assert/strict";
import test from "node:test";
import { quoteState, quoteSummary, salesByDay, todoCounts, topProducts } from "../lib/admin-metrics.ts";

const now = new Date("2026-12-10T12:00:00+03:00");
const order = (o: Partial<Parameters<typeof salesByDay>[0][number]>) => ({ createdAt: now.toISOString(), status: "printing", totalKes: 1000, payment: { state: "confirmed" }, lines: [{ title: "Flyers", totalKes: 1000, fileState: "accepted" }], ...o });

test("sales count only paid, live orders on their Nairobi day", () => {
  const days = salesByDay([order({}), order({ status: "cancelled" }), order({ payment: { state: "unreviewed" } }), order({ createdAt: "2026-12-09T08:00:00+03:00", totalKes: 500 })], 7, now);
  assert.equal(days.length, 7);
  assert.equal(days[6].kes, 1000);
  assert.equal(days[5].kes, 500);
});

test("to-do counts match the desk steps", () => {
  const todo = todoCounts([order({ status: "received", payment: { state: "unreviewed" } }), order({ status: "confirmed", lines: [{ title: "A", totalKes: 1, fileState: "received" }] }), order({ status: "dispatched" }), order({ status: "ready", fulfillment: "pickup" })], [{ createdAt: now.toISOString(), validUntil: new Date(now.getTime() + 86_400_000).toISOString(), status: "open", totalKes: 1 }], now);
  assert.deepEqual(todo, { confirmPayment: 1, checkArtwork: 1, startPrinting: 1, sendOut: 0, markDelivered: 2, quotesExpiring: 1, replyToLeads: 0 });
});

test("top products rank by paid revenue", () => {
  const top = topProducts([order({ lines: [{ title: "Mugs", totalKes: 300 }, { title: "Flyers", totalKes: 900 }] }), order({ lines: [{ title: "Mugs", totalKes: 800 }] })]);
  assert.deepEqual(top.map((item) => item.title), ["Mugs", "Flyers"]);
});

test("quotes are open, ordered or expired, with a win rate", () => {
  const past = new Date(now.getTime() - 86_400_000).toISOString();
  const future = new Date(now.getTime() + 86_400_000).toISOString();
  assert.equal(quoteState({ createdAt: past, validUntil: past, status: "open", totalKes: 1 }, now), "expired");
  const summary = quoteSummary([{ createdAt: past, validUntil: future, status: "open", totalKes: 100 }, { createdAt: past, validUntil: past, status: "ordered", totalKes: 300 }, { createdAt: past, validUntil: past, status: "open", totalKes: 50 }], now);
  assert.deepEqual(summary, { openKes: 100, openCount: 1, wonKes: 300, wonCount: 1, winRate: 50 });
});

test("new leads show up as a reply-to to-do", async () => {
  const { todoCounts } = await import("../lib/admin-metrics.ts");
  const todo = todoCounts([], [], new Date(), [{ status: "new" }, { status: "contacted" }, { status: "new" }]);
  assert.equal(todo.replyToLeads, 2);
});
