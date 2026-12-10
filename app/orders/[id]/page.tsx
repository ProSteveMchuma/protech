import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtworkResubmit } from "@/components/store/ArtworkResubmit";
import { AutoRefresh } from "@/components/store/AutoRefresh";
import { OrderTracker } from "@/components/store/OrderTracker";
import { customerMayReplaceArtwork, lineFileState, statusLabels } from "@/lib/order-desk";
import { orderReference, trackingFinished } from "@/lib/order-tracking";
import { getPrintOrder } from "@/lib/print-orders";
import { formatKes } from "@/lib/printshop/pricing";
import { whatsappHref } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track your order",
  robots: { index: false, follow: false },
};

const fileCopy = {
  missing: "Artwork has not arrived yet.",
  received: "Artwork received. We are checking it.",
  accepted: "Artwork accepted.",
  rejected: "Artwork needs a new file.",
};

export default async function OrderStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getPrintOrder(id);
  if (!order) notFound();
  const ref = orderReference(order.id);
  const finished = trackingFinished(order.status);
  return (
    <div className="bg-neutral-50 px-4 py-8 sm:py-12">
      {!finished && <AutoRefresh seconds={60} />}
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-100 sm:p-7" aria-labelledby="track-heading">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#ff0030]">Track your order</p>
              <h1 id="track-heading" className="mt-1 font-mono text-2xl font-bold tabular-nums">{ref}</h1>
            </div>
            <p className="text-right"><span className="block text-xs text-neutral-500">Total</span><span className="font-mono text-xl font-bold tabular-nums">{formatKes(order.totalKes)}</span></p>
          </div>
          <p className={`mt-4 rounded-2xl px-4 py-3 text-sm font-semibold ${order.status === "cancelled" ? "bg-neutral-100 text-neutral-700" : order.status === "delivered" ? "bg-emerald-50 text-emerald-900" : "bg-[#fff5f6] text-neutral-900"}`}>{statusLabels[order.status]}</p>
          <div className="mt-4"><OrderTracker order={order} /></div>
          <p className="mt-3 text-xs text-neutral-500">{finished ? "This order is complete." : "This page updates by itself. We also email you at each step."}</p>
        </section>

        <div className="grid content-start gap-6">
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-100 sm:p-7" aria-labelledby="items-heading">
            <h2 id="items-heading" className="text-lg font-black">Your items</h2>
            <ul className="mt-3 divide-y divide-neutral-100">
              {order.lines.map((line) => {
                const state = lineFileState(line);
                const canReplace = Boolean(line.lineId) && customerMayReplaceArtwork(state, order.status);
                return (
                  <li key={line.lineId || `${line.slug}-${line.summary}`} className="grid gap-2 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0"><p className="font-bold">{line.title}</p><p className="text-sm text-neutral-500">{line.quantity.toLocaleString("en-KE")} · {line.summary}</p></div>
                      <p className="font-mono font-bold tabular-nums">{formatKes(line.totalKes)}</p>
                    </div>
                    {canReplace ? <ArtworkResubmit orderId={order.id} lineId={line.lineId} kind={state === "rejected" ? "rejected" : "missing"} /> : <p className="text-sm text-neutral-500">{fileCopy[state]}</p>}
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-100 sm:p-7" aria-labelledby="where-heading">
            <h2 id="where-heading" className="text-lg font-black">{order.fulfillment === "pickup" ? "Collection" : "Delivery"}</h2>
            <p className="mt-2 text-sm text-neutral-600">{order.fulfillment === "pickup" ? `Collect at ${order.customer.address}.` : `To ${order.customer.address}, ${order.customer.county}.`} We print once the payment and artwork are both accepted.</p>
            <a href={whatsappHref(`Hello ProPrint, I'm checking on order ${ref}.`)} target="_blank" rel="noopener noreferrer" className="mt-4 flex h-12 items-center justify-center rounded-2xl border border-neutral-300 text-sm font-bold">Ask about this order on WhatsApp</a>
          </section>
          <Link href="/shop" className="inline-flex h-12 items-center justify-center rounded-2xl bg-[#ff0030] text-sm font-bold text-white">Back to the shop</Link>
        </div>
      </div>
    </div>
  );
}
