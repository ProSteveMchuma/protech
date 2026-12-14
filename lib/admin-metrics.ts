// Numbers for the admin overview. Pure functions over orders and quotes, so they are easy to test.

type OrderLike = {
  createdAt: string;
  status: string;
  totalKes: number;
  payment?: { state?: string };
  lines: { title: string; totalKes: number; fileState?: string }[];
  fulfillment?: "delivery" | "pickup";
};
type QuoteLike = { createdAt: string; validUntil: string; status: "open" | "ordered"; totalKes: number };

const dayKey = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });

/** Paid sales per day for the last `days` days, oldest first. Cancelled orders do not count. */
export function salesByDay(orders: OrderLike[], days: number, now = new Date()) {
  const buckets = new Map<string, { day: string; kes: number; orders: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const day = dayKey(new Date(now.getTime() - i * 86_400_000));
    buckets.set(day, { day, kes: 0, orders: 0 });
  }
  for (const order of orders) {
    if (order.status === "cancelled" || order.payment?.state !== "confirmed") continue;
    const bucket = buckets.get(dayKey(new Date(order.createdAt)));
    if (bucket) {
      bucket.kes += order.totalKes;
      bucket.orders += 1;
    }
  }
  return [...buckets.values()];
}

/** What needs doing today, in the order the desk works through it. */
export function todoCounts(orders: OrderLike[], quotes: QuoteLike[], now = new Date(), leads: { status: string }[] = []) {
  const live = orders.filter((order) => order.status !== "cancelled");
  const soon = now.getTime() + 3 * 86_400_000;
  return {
    confirmPayment: live.filter((order) => order.status === "received" && order.payment?.state !== "confirmed" && order.payment?.state !== "rejected").length,
    checkArtwork: live.filter((order) => order.lines.some((line) => line.fileState === "received")).length,
    startPrinting: live.filter((order) => order.status === "confirmed").length,
    sendOut: live.filter((order) => order.status === "printing").length,
    markDelivered: live.filter((order) => order.status === "dispatched" || (order.status === "ready" && order.fulfillment === "pickup")).length,
    quotesExpiring: quotes.filter((quote) => quote.status === "open" && new Date(quote.validUntil).getTime() > now.getTime() && new Date(quote.validUntil).getTime() <= soon).length,
    // Price requests, saved carts and enquiries nobody has replied to yet.
    replyToLeads: leads.filter((lead) => lead.status === "new").length,
  };
}

export function topProducts(orders: OrderLike[], limit = 5) {
  const totals = new Map<string, number>();
  for (const order of orders) {
    if (order.status === "cancelled" || order.payment?.state !== "confirmed") continue;
    for (const line of order.lines) totals.set(line.title, (totals.get(line.title) ?? 0) + line.totalKes);
  }
  return [...totals.entries()].map(([title, kes]) => ({ title, kes })).sort((a, b) => b.kes - a.kes).slice(0, limit);
}

export type QuoteState = "open" | "ordered" | "expired";
export function quoteState(quote: QuoteLike, now = new Date()): QuoteState {
  if (quote.status === "ordered") return "ordered";
  return new Date(quote.validUntil).getTime() < now.getTime() ? "expired" : "open";
}

export function quoteSummary(quotes: QuoteLike[], now = new Date()) {
  const states = quotes.map((quote) => ({ quote, state: quoteState(quote, now) }));
  const sum = (state: QuoteState) => states.filter((item) => item.state === state).reduce((total, item) => total + item.quote.totalKes, 0);
  const count = (state: QuoteState) => states.filter((item) => item.state === state).length;
  const decided = count("ordered") + count("expired");
  return { openKes: sum("open"), openCount: count("open"), wonKes: sum("ordered"), wonCount: count("ordered"), winRate: decided ? Math.round((count("ordered") / decided) * 100) : null };
}
