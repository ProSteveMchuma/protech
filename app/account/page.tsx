import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountProfile } from "@/components/store/AccountProfile";
import { ReorderButton } from "@/components/store/ReorderButton";
import { quoteState } from "@/lib/admin-metrics";
import { lineFileState } from "@/lib/order-desk";
import { orderReference, trackingSteps } from "@/lib/order-tracking";
import { listAccountOrders } from "@/lib/print-orders";
import { formatKes } from "@/lib/printshop/pricing";
import { listQuotesForEmail } from "@/lib/quotes";

export const metadata: Metadata = {
  title: "Account",
  description: "Your ProPrint orders, quotations and details.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
const pill: Record<string, string> = {
  done: "bg-emerald-100 text-emerald-800",
  active: "bg-[#fff5f6] text-[#c8002a]",
  off: "bg-neutral-100 text-neutral-600",
};

export default async function AccountPage() {
  let user = null;
  try {
    const { currentShopUser } = await import("@/lib/shop-session");
    user = await currentShopUser();
  } catch (err) {
    console.error("[account]", err instanceof Error ? err.message : err);
  }
  if (!user) redirect("/auth/login?callbackUrl=/account");
  const [orders, quotes] = await Promise.all([listAccountOrders(user), listQuotesForEmail(user.email).catch(() => [])]);
  const greeting = user.name && user.name !== "User" ? user.name.split(" ")[0] : "there";
  const active = orders.filter((order) => order.status !== "delivered" && order.status !== "cancelled");
  const spent = orders.filter((order) => order.payment?.state === "confirmed" && order.status !== "cancelled").reduce((sum, order) => sum + order.totalKes, 0);
  const openQuotes = quotes.filter((quote) => quoteState(quote) === "open");

  return (
    <div className="bg-neutral-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#ff0030]">Your account</p>
            <h1 className="mt-1 text-4xl font-black tracking-tight">Hello, {greeting}</h1>
            <p className="mt-1 text-sm text-neutral-600">{user.email}{user.company ? ` · ${user.company}` : ""}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {user.role === "admin" ? <Link href="/admin" className="inline-flex h-11 items-center rounded-2xl bg-neutral-950 px-4 text-sm font-semibold text-white">Open the desk</Link> : null}
            <Link href="/shop" className="inline-flex h-11 items-center rounded-2xl bg-[#ff0030] px-4 text-sm font-semibold text-white">New order</Link>
            <Link href="/auth/sign-out" className="inline-flex h-11 items-center rounded-2xl border border-neutral-200 bg-white px-4 text-sm font-semibold">Sign out</Link>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-100"><dt className="text-xs text-neutral-500">In progress</dt><dd className="mt-1 font-mono text-2xl font-bold tabular-nums">{active.length}</dd></div>
          <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-100"><dt className="text-xs text-neutral-500">Open quotes</dt><dd className="mt-1 font-mono text-2xl font-bold tabular-nums">{openQuotes.length}</dd></div>
          <div className="rounded-2xl bg-white p-4 ring-1 ring-neutral-100"><dt className="text-xs text-neutral-500">Total spent</dt><dd className="mt-1 font-mono text-lg font-bold tabular-nums sm:text-2xl">{formatKes(spent)}</dd></div>
        </dl>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-100 sm:p-6" aria-labelledby="orders-heading">
            <h2 id="orders-heading" className="text-lg font-black">Orders</h2>
            {orders.length === 0 ? (
              <p className="mt-3 text-sm leading-6 text-neutral-600">No orders yet. Orders placed with this email or your saved phone number appear here.</p>
            ) : (
              <ul className="mt-3 grid gap-3">
                {orders.map((order) => {
                  const current = trackingSteps(order).filter((step) => step.state !== "todo").pop();
                  const tone = order.status === "delivered" ? "done" : order.status === "cancelled" ? "off" : "active";
                  const needsArt = order.lines.some((line) => ["missing", "rejected"].includes(lineFileState(line))) && order.status !== "cancelled";
                  return (
                    <li key={order.id} className="rounded-2xl border border-neutral-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-sm font-bold tabular-nums">{orderReference(order.id)}</p>
                          <p className="text-xs text-neutral-500">{dateFmt.format(new Date(order.createdAt))}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${pill[tone]}`}>{order.status === "cancelled" ? "Cancelled" : current?.title}</span>
                      </div>
                      <p className="mt-2 text-sm text-neutral-700">{order.lines.map((line) => `${line.title} × ${line.quantity.toLocaleString("en-KE")}`).join(", ")}</p>
                      {needsArt && <p className="mt-1 text-xs font-semibold text-[#ff0030]">Artwork needed. Open the order to upload it.</p>}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="mr-auto font-mono font-bold tabular-nums">{formatKes(order.totalKes)}</span>
                        <Link href={`/orders/${order.id}`} className="inline-flex h-10 items-center rounded-xl border border-neutral-300 px-3 text-xs font-bold">Track</Link>
                        <Link href={`/orders/${order.id}/invoice`} className="inline-flex h-10 items-center rounded-xl border border-neutral-300 px-3 text-xs font-bold">Invoice</Link>
                        <ReorderButton lines={order.lines.map((line) => ({ slug: line.slug, title: line.title, quantity: line.quantity, unitKes: Math.round(line.totalKes / line.quantity), totalKes: line.totalKes, summary: line.summary, spec: line.spec }))} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="grid content-start gap-6">
            <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-100 sm:p-6" aria-labelledby="quotes-heading">
              <h2 id="quotes-heading" className="text-lg font-black">Quotations</h2>
              {quotes.length === 0 ? (
                <p className="mt-2 text-sm leading-6 text-neutral-600">Make a formal quotation from your cart with <b>Get a formal quotation</b>. It will show here.</p>
              ) : (
                <ul className="mt-3 divide-y divide-neutral-100">
                  {quotes.map((quote) => {
                    const state = quoteState(quote);
                    return (
                      <li key={quote.id} className="flex items-center justify-between gap-3 py-3">
                        <div><Link href={`/quote/${quote.id}`} className="font-mono text-sm font-bold">{quote.number}</Link><p className="text-xs text-neutral-500">{dateFmt.format(new Date(quote.createdAt))} · {quote.lines.length} item{quote.lines.length === 1 ? "" : "s"}</p></div>
                        <div className="text-right"><p className="font-mono text-sm font-bold tabular-nums">{formatKes(quote.totalKes)}</p><span className={`text-xs font-bold capitalize ${state === "open" ? "text-[#c8002a]" : state === "ordered" ? "text-emerald-700" : "text-neutral-500"}`}>{state}</span></div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
            <AccountProfile name={user.name} phone={user.phone} company={user.company} address={user.address} county={user.county} />
          </div>
        </div>
      </div>
    </div>
  );
}
