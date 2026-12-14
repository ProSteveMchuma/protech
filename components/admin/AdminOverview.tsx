"use client";

import Link from "next/link";
import { quoteSummary, salesByDay, todoCounts, topProducts } from "@/lib/admin-metrics";
import type { PrintOrder } from "@/lib/print-orders";
import type { Quote } from "@/lib/quotes";

const kes = (value: number) => `KES ${value.toLocaleString("en-KE")}`;

/** The desk's home screen: what needs doing now, then how sales and quotes are going. */
export function AdminOverview({ orders, quotes, leads = [], onOpen }: { orders: PrintOrder[]; quotes: Quote[]; leads?: { status: string }[]; onOpen: (tab: "orders" | "payments" | "quotes" | "leads", status?: string) => void }) {
  const todo = todoCounts(orders, quotes, new Date(), leads);
  const week = salesByDay(orders, 7);
  const month = salesByDay(orders, 30);
  const weekKes = week.reduce((sum, day) => sum + day.kes, 0);
  const monthKes = month.reduce((sum, day) => sum + day.kes, 0);
  const monthOrders = month.reduce((sum, day) => sum + day.orders, 0);
  const peak = Math.max(1, ...month.map((day) => day.kes));
  const top = topProducts(orders);
  const q = quoteSummary(quotes);

  const tasks = [
    { label: "Confirm M-Pesa payments", count: todo.confirmPayment, go: () => onOpen("orders", "received") },
    { label: "Check new artwork", count: todo.checkArtwork, go: () => onOpen("orders", "all") },
    { label: "Start printing", count: todo.startPrinting, go: () => onOpen("orders", "confirmed") },
    { label: "Send out or mark ready", count: todo.sendOut, go: () => onOpen("orders", "printing") },
    { label: "Mark delivered or collected", count: todo.markDelivered, go: () => onOpen("orders", "dispatched") },
    { label: "Quotes expiring in 3 days", count: todo.quotesExpiring, go: () => onOpen("quotes") },
    { label: "Reply to new leads on WhatsApp", count: todo.replyToLeads, go: () => onOpen("leads") },
  ];

  return (
    <div className="grid gap-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="todo-heading">
        <h2 id="todo-heading" className="text-lg font-bold text-slate-900">Today&apos;s to-do</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <li key={task.label}>
              <button type="button" onClick={task.go} className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold ${task.count ? "border-amber-300 bg-amber-50 text-amber-900" : "border-slate-200 text-slate-500"}`}>
                {task.label}
                <span className={`grid min-w-8 place-items-center rounded-full px-2 py-0.5 font-mono text-sm font-bold ${task.count ? "bg-amber-500 text-white" : "bg-slate-100"}`}>{task.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Paid sales, last 7 days" value={kes(weekKes)} />
        <Stat label="Paid sales, last 30 days" value={kes(monthKes)} />
        <Stat label="Paid orders, last 30 days" value={String(monthOrders)} sub={monthOrders ? `Average ${kes(Math.round(monthKes / monthOrders))}` : undefined} />
        <Stat label="Open quotes" value={kes(q.openKes)} sub={`${q.openCount} open · win rate ${q.winRate === null ? "—" : `${q.winRate}%`}`} />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="sales-heading">
        <div className="flex items-baseline justify-between">
          <h2 id="sales-heading" className="text-lg font-bold text-slate-900">Paid sales, last 30 days</h2>
          <span className="text-xs text-slate-500">Confirmed payments only</span>
        </div>
        <div className="mt-4 flex h-40 items-end gap-1" role="img" aria-label={`Daily paid sales over 30 days, total ${kes(monthKes)}`}>
          {month.map((day) => (
            <div key={day.day} className="group relative flex-1">
              <div className="w-full rounded-t bg-[#ff0030]/80 group-hover:bg-[#ff0030]" style={{ height: `${Math.max(day.kes ? 4 : 1, (day.kes / peak) * 150)}px` }} />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-xs text-white group-hover:block">{day.day}: {kes(day.kes)}</span>
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-xs text-slate-400"><span>{month[0]?.day}</span><span>Today</span></div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="top-heading">
          <h2 id="top-heading" className="text-lg font-bold text-slate-900">Top products by paid sales</h2>
          {top.length === 0 ? <p className="mt-3 text-sm text-slate-500">No paid orders yet.</p> : (
            <ol className="mt-3 grid gap-2">
              {top.map((item, index) => (
                <li key={item.title} className="flex items-center justify-between gap-3 text-sm"><span><span className="mr-2 font-mono text-slate-400">{index + 1}</span>{item.title}</span><span className="font-mono font-bold">{kes(item.kes)}</span></li>
              ))}
            </ol>
          )}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="status-heading">
          <h2 id="status-heading" className="text-lg font-bold text-slate-900">Orders by status</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {["received", "confirmed", "printing", "ready", "dispatched", "delivered", "cancelled"].map((status) => (
              <li key={status}><button type="button" onClick={() => onOpen("orders", status)} className="flex w-full justify-between rounded-lg bg-slate-50 px-3 py-2 hover:bg-slate-100"><span className="capitalize">{status}</span><b className="font-mono">{orders.filter((order) => order.status === status).length}</b></button></li>
            ))}
          </ul>
          <Link href="/track" className="mt-3 inline-block text-xs font-semibold text-blue-700">Customer tracking page →</Link>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 font-mono text-2xl font-bold text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
