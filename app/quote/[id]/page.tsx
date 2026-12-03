import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/components/Logo";
import { QuoteActions } from "@/components/quotes/QuoteActions";
import { business, pickup } from "@/lib/config";
import { FREE_DELIVERY_FROM_KES, formatKes, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES } from "@/lib/printshop/pricing";
import { getQuote, quoteExpired } from "@/lib/quotes";
import { whatsappDisplay, whatsappHref } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quotation",
  robots: { index: false, follow: false },
};

const dateFmt = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" });
const timeFmt = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi" });

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quote = await getQuote(id).catch(() => null);
  if (!quote) notFound();
  const expired = quoteExpired(quote);
  const negotiated = quote.source === "offer";
  const freeDelivery = quote.totalKes >= FREE_DELIVERY_FROM_KES;

  return (
    <div className="bg-neutral-50 px-3 py-6 sm:px-6 sm:py-10 print:bg-white print:p-0">
      <QuoteActions
        quoteId={quote.id}
        number={quote.number}
        discountKes={quote.discountKes}
        validUntil={quote.validUntil}
        expired={expired}
        ordered={quote.status === "ordered"}
        lines={quote.lines.map((line) => ({ slug: line.slug, title: line.title, quantity: line.quantity, unitKes: Math.round(line.totalKes / line.quantity), totalKes: line.totalKes, summary: line.summary, spec: line.spec }))}
        whatsapp={whatsappHref(`Hello ProPrint, I have a question about quotation ${quote.number}.`)}
      />

      <article className="mx-auto mt-4 max-w-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-200 sm:p-10 print:mt-0 print:max-w-none print:p-0 print:shadow-none print:ring-0">
        <div className="flex flex-col gap-5 border-b-4 border-[#ff0030] pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Logo tone="shop" size={40} />
            <p className="mt-3 text-xs leading-5 text-neutral-600">
              {business.name}<br />
              {pickup.address}, Nairobi<br />
              {business.supportEmail} · WhatsApp {whatsappDisplay()}<br />
              {business.domain}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-display text-3xl font-medium tracking-tight">Quotation</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs sm:justify-end">
              <dt className="text-neutral-500">Number</dt><dd className="font-mono font-bold tabular-nums">{quote.number}</dd>
              <dt className="text-neutral-500">Date</dt><dd>{dateFmt.format(new Date(quote.createdAt))}</dd>
              <dt className="text-neutral-500">Valid until</dt><dd className={expired ? "font-bold text-[#ff0030]" : ""}>{negotiated ? timeFmt.format(new Date(quote.validUntil)) : dateFmt.format(new Date(quote.validUntil))}{expired ? " (expired)" : ""}</dd>
            </dl>
          </div>
        </div>

        <section className="mt-6 grid gap-1 text-sm">
          <p className="text-[11px] font-bold uppercase tracking-[.16em] text-neutral-500">Prepared for</p>
          <p className="text-lg font-bold">{quote.customer.organisation}</p>
          <p className="text-neutral-600">Attn: {quote.customer.name} · {quote.customer.email} · <span className="font-mono tabular-nums">+{quote.customer.phone}</span>{quote.customer.kraPin ? <> · KRA PIN <span className="font-mono">{quote.customer.kraPin}</span></> : null}</p>
        </section>

        <div className="mt-6">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-900 text-[11px] uppercase tracking-[.12em] text-neutral-500">
                <th className="py-2 pr-2 font-bold">#</th>
                <th className="py-2 pr-2 font-bold">Item</th>
                <th className="py-2 pr-2 text-right font-bold">Qty</th>
                <th className="hidden py-2 pr-2 text-right font-bold sm:table-cell print:table-cell">Unit</th>
                <th className="py-2 text-right font-bold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {quote.lines.map((line, index) => (
                <tr key={line.lineId} className="border-b border-neutral-100 align-top break-inside-avoid">
                  <td className="py-3 pr-2 font-mono text-neutral-400 tabular-nums">{index + 1}</td>
                  <td className="py-3 pr-2"><p className="font-semibold">{line.title}</p><p className="text-xs leading-5 text-neutral-500">{line.summary}</p><p className="font-mono text-xs tabular-nums text-neutral-500 sm:hidden print:hidden">@ KES {(line.totalKes / line.quantity).toLocaleString("en-KE", { maximumFractionDigits: 2 })}</p></td>
                  <td className="py-3 pr-2 text-right font-mono tabular-nums">{line.quantity.toLocaleString("en-KE")}</td>
                  <td className="hidden py-3 pr-2 text-right font-mono tabular-nums sm:table-cell print:table-cell">{(line.totalKes / line.quantity).toLocaleString("en-KE", { maximumFractionDigits: 2 })}</td>
                  <td className="py-3 text-right font-mono font-semibold tabular-nums">{line.totalKes.toLocaleString("en-KE")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="ml-auto mt-4 grid max-w-xs gap-2 text-sm break-inside-avoid">
          <div className="flex justify-between gap-4"><dt className="text-neutral-600">Subtotal</dt><dd className="font-mono tabular-nums">{formatKes(quote.subtotalKes)}</dd></div>
          {quote.discountKes > 0 && <div className="flex justify-between gap-4 text-[#ff0030]"><dt>Agreed discount</dt><dd className="font-mono tabular-nums">−{formatKes(quote.discountKes)}</dd></div>}
          <div className="flex justify-between gap-4"><dt className="text-neutral-600">Delivery</dt><dd className="text-right text-neutral-600">{freeDelivery ? "Free" : "At checkout"}</dd></div>
          <div className="flex justify-between gap-4 border-t-2 border-neutral-900 pt-2 text-lg font-extrabold"><dt>Total</dt><dd className="font-mono tabular-nums">{formatKes(quote.totalKes)}</dd></div>
        </dl>

        {quote.extras.length > 0 && (
          <section className="mt-6 rounded-lg bg-[#fff5f6] p-4 text-sm break-inside-avoid">
            <p className="font-bold">Included at no extra cost</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-700">{quote.extras.map((extra) => <li key={extra}>{extra}</li>)}</ul>
          </section>
        )}

        <section className="mt-8 grid gap-6 text-xs leading-5 text-neutral-600 sm:grid-cols-2 break-inside-avoid">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.16em] text-neutral-900">Payment</p>
            <p className="mt-2">M-Pesa Paybill <span className="font-mono font-bold tabular-nums text-neutral-900">{business.paybill}</span>, account <span className="font-mono font-bold text-neutral-900">{quote.number}</span>. Use &ldquo;Order this quote&rdquo; to check out and enter the M-Pesa code; we confirm it before printing.</p>
            <p className="mt-2">Prices are in Kenya shillings. Delivery is free over {formatKes(FREE_DELIVERY_FROM_KES)}; otherwise {formatKes(NAIROBI_DELIVERY_KES)} in Nairobi and {formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} elsewhere. Collection at {pickup.address} is free.</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.16em] text-neutral-900">Terms</p>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>Valid until the date above. Prices follow our published price list.</li>
              <li>Printing starts after payment and artwork approval.</li>
              <li>Colour may vary slightly between screen and print, and across materials.</li>
              <li>Turnaround counts business days from artwork approval.</li>
            </ul>
          </div>
        </section>

        <section className="mt-10 grid grid-cols-2 gap-6 text-xs text-neutral-500 break-inside-avoid">
          <div><div className="h-12 border-b border-neutral-400" /><p className="mt-1">For {business.name}</p></div>
          <div><div className="h-12 border-b border-neutral-400" /><p className="mt-1">Accepted for {quote.customer.organisation} (name, signature, date)</p></div>
        </section>
      </article>
    </div>
  );
}
