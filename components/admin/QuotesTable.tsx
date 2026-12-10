"use client";

import { useState } from "react";
import { quoteState, type QuoteState } from "@/lib/admin-metrics";
import type { Quote } from "@/lib/quotes";

const stateStyle: Record<QuoteState, string> = { open: "bg-blue-100 text-blue-700", ordered: "bg-emerald-100 text-emerald-700", expired: "bg-slate-200 text-slate-600" };
const dateFmt = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", timeZone: "Africa/Nairobi" });

/** Every quotation and negotiated deal, so open ones get a follow-up before they expire. */
export function QuotesTable({ quotes, filter }: { quotes: Quote[]; filter: string }) {
  const [show, setShow] = useState<"all" | QuoteState>("open");
  const term = filter.trim().toLowerCase();
  const rows = quotes
    .map((quote) => ({ quote, state: quoteState(quote) }))
    .filter(({ quote, state }) => (show === "all" || state === show) && (!term || `${quote.number} ${quote.customer.organisation} ${quote.customer.name} ${quote.customer.email} ${quote.customer.phone}`.toLowerCase().includes(term)));
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {(["open", "ordered", "expired", "all"] as const).map((state) => (
          <button key={state} type="button" onClick={() => setShow(state)} className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${show === state ? "bg-neutral-950 text-white" : "bg-white text-slate-600"}`}>{state}</button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="p-3">Quote</th><th className="p-3">Customer</th><th className="p-3">Total</th><th className="p-3">Valid until</th><th className="p-3">Status</th><th className="p-3">Follow up</th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-slate-500">No quotes here.</td></tr>
            ) : rows.map(({ quote, state }) => (
              <tr key={quote.id} className="border-t border-slate-100 align-top">
                <td className="p-3"><a href={`/quote/${quote.id}`} target="_blank" rel="noreferrer" className="font-mono font-semibold text-blue-700">{quote.number}</a><div className="text-xs text-slate-500">{dateFmt.format(new Date(quote.createdAt))} · {quote.source === "offer" ? "Negotiated" : "Quote"}</div></td>
                <td className="p-3"><div className="font-semibold">{quote.customer.organisation}</div><div className="text-xs text-slate-500">{quote.customer.name} · {quote.customer.email}</div></td>
                <td className="p-3 font-mono">KES {quote.totalKes.toLocaleString("en-KE")}{quote.discountKes > 0 && <div className="text-xs text-slate-500">−{quote.discountKes.toLocaleString("en-KE")} agreed</div>}</td>
                <td className="p-3">{dateFmt.format(new Date(quote.validUntil))}</td>
                <td className="p-3"><span className={`rounded-full px-2 py-1 text-xs font-bold capitalize ${stateStyle[state]}`}>{state}</span></td>
                <td className="p-3">
                  <a href={`https://wa.me/${quote.customer.phone}?text=${encodeURIComponent(`Hello ${quote.customer.name.split(" ")[0]}, this is ProPrint following up on quotation ${quote.number}. Can we go ahead with the order?`)}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-emerald-700">WhatsApp</a>
                  <span className="mx-1 text-slate-300">·</span>
                  <a href={`mailto:${quote.customer.email}?subject=${encodeURIComponent(`[ProPrint] Quotation ${quote.number}`)}`} className="text-xs font-semibold text-blue-700">Email</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
