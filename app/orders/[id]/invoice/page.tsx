import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/Logo";
import { PrintButton } from "@/components/store/PrintButton";
import { business, pickup } from "@/lib/config";
import { orderReference } from "@/lib/order-tracking";
import { getPrintOrder } from "@/lib/print-orders";
import { formatKes } from "@/lib/printshop/pricing";
import { whatsappDisplay } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Invoice", robots: { index: false, follow: false } };

const dateFmt = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" });

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getPrintOrder(id);
  if (!order) notFound();
  const ref = orderReference(order.id);
  const paid = order.payment?.state === "confirmed";
  return (
    <div className="bg-neutral-50 px-3 py-6 sm:px-6 sm:py-10 print:bg-white print:p-0">
      <div className="mx-auto flex max-w-3xl flex-wrap gap-2 print:hidden">
        <PrintButton />
        <Link href={`/orders/${order.id}`} className="flex h-12 items-center rounded-full border border-neutral-300 bg-white px-6 text-sm font-bold">Back to tracking</Link>
      </div>
      <article className="mx-auto mt-4 max-w-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200 sm:p-10 print:mt-0 print:max-w-none print:p-0 print:shadow-none print:ring-0">
        <div className="flex flex-col gap-5 border-b-4 border-[#ff0030] pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Logo tone="shop" size={40} />
            <p className="mt-3 text-xs leading-5 text-neutral-600">{business.name}<br />{pickup.address}, Nairobi<br />{business.supportEmail} · WhatsApp {whatsappDisplay()}</p>
          </div>
          <div className="sm:text-right">
            <p className="font-display text-3xl font-medium tracking-tight">Invoice</p>
            <p className="mt-1 font-mono text-sm font-bold tabular-nums">{ref}</p>
            <p className="text-xs text-neutral-500">{dateFmt.format(new Date(order.createdAt))}</p>
            <p className={`mt-2 inline-block rounded-md border-2 px-2 py-0.5 text-xs font-black tracking-widest ${paid ? "border-emerald-600 text-emerald-700" : "border-[#ff0030] text-[#ff0030]"}`}>{paid ? "PAID" : "PAYMENT BEING CONFIRMED"}</p>
          </div>
        </div>
        <section className="mt-6 text-sm">
          <p className="text-[11px] font-bold uppercase tracking-[.16em] text-neutral-500">Billed to</p>
          <p className="mt-1 text-lg font-bold">{order.customer.name}</p>
          <p className="text-neutral-600">{order.customer.email} · <span className="font-mono">+{order.customer.phone}</span><br />{order.fulfillment === "pickup" ? `Collection at ${pickup.address}` : `${order.customer.address}, ${order.customer.county}`}</p>
        </section>
        <table className="mt-6 w-full text-left text-sm">
          <thead><tr className="border-b border-neutral-900 text-[11px] uppercase tracking-[.12em] text-neutral-500"><th className="py-2 pr-2">Item</th><th className="py-2 pr-2 text-right">Qty</th><th className="py-2 text-right">Amount</th></tr></thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={line.lineId || line.title} className="border-b border-neutral-100 align-top break-inside-avoid">
                <td className="py-3 pr-2"><p className="font-semibold">{line.title}</p><p className="text-xs text-neutral-500">{line.summary}</p></td>
                <td className="py-3 pr-2 text-right font-mono tabular-nums">{line.quantity.toLocaleString("en-KE")}</td>
                <td className="py-3 text-right font-mono font-semibold tabular-nums">{line.totalKes.toLocaleString("en-KE")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="ml-auto mt-4 grid max-w-xs gap-2 text-sm">
          <div className="flex justify-between"><dt className="text-neutral-600">Items</dt><dd className="font-mono tabular-nums">{formatKes(order.lines.reduce((sum, line) => sum + line.totalKes, 0))}</dd></div>
          {order.subtotalKes < order.lines.reduce((sum, line) => sum + line.totalKes, 0) && <div className="flex justify-between text-[#ff0030]"><dt>Agreed discount</dt><dd className="font-mono tabular-nums">−{formatKes(order.lines.reduce((sum, line) => sum + line.totalKes, 0) - order.subtotalKes)}</dd></div>}
          <div className="flex justify-between"><dt className="text-neutral-600">Delivery</dt><dd className="font-mono tabular-nums">{order.deliveryKes ? formatKes(order.deliveryKes) : "Free"}</dd></div>
          <div className="flex justify-between border-t-2 border-neutral-900 pt-2 text-lg font-extrabold"><dt>Total</dt><dd className="font-mono tabular-nums">{formatKes(order.totalKes)}</dd></div>
        </dl>
        <p className="mt-8 text-xs leading-5 text-neutral-600">Paid by M-Pesa Paybill <span className="font-mono font-bold">{business.paybill}</span>, transaction <span className="font-mono font-bold">{order.mpesaCode}</span>. Prices are in Kenya shillings.</p>
      </article>
    </div>
  );
}
