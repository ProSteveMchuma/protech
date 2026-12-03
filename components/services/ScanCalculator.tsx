"use client";

import { useState } from "react";
import { BULK_SCAN_FROM_PAGES, FREE_PICKUP_FROM_PAGES, quoteScan, scanRates } from "@/lib/printshop/services";
import { formatKes } from "@/lib/printshop/pricing";

const fieldClass = "mt-1 h-12 w-full rounded-xl border border-neutral-200 bg-white px-3 text-base focus:border-[#ff0030] focus:outline-none";
const presets = [
  { label: "One file", pages: 150 },
  { label: "A cabinet drawer", pages: 2500 },
  { label: "A full cabinet", pages: 10000 },
];

export function ScanCalculator({ whatsappBase }: { whatsappBase: string }) {
  const [a4Pages, setA4Pages] = useState(2500);
  const [largePages, setLargePages] = useState(0);
  const [pickup, setPickup] = useState(true);
  const quote = quoteScan({ a4Pages, largePages, pickup });
  const toBulk = BULK_SCAN_FROM_PAGES - a4Pages;

  const message = `Hello ProPrint, I'd like documents scanned: about ${a4Pages.toLocaleString("en-KE")} A4 pages${largePages ? ` and ${largePages} large pages` : ""}${pickup ? ", with pickup from our office" : ""}. Website estimate: ${formatKes(quote.totalKes)}.`;

  return (
    <div className="grid gap-6 rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="text-sm font-semibold">How much paper?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button key={preset.label} type="button" onClick={() => setA4Pages(preset.pages)} aria-pressed={a4Pages === preset.pages} className={`min-h-11 rounded-full border px-4 text-sm font-bold ${a4Pages === preset.pages ? "border-[#ff0030] bg-[#fff5f6] text-[#ff0030]" : "border-neutral-200 text-neutral-700"}`}>
              {preset.label} <span className="font-normal text-neutral-500">~{preset.pages.toLocaleString("en-KE")} pages</span>
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">A4 pages
            <input type="number" inputMode="numeric" min={0} value={a4Pages} onChange={(event) => setA4Pages(Math.max(0, Number(event.target.value) || 0))} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">A3 or drawings
            <input type="number" inputMode="numeric" min={0} value={largePages} onChange={(event) => setLargePages(Math.max(0, Number(event.target.value) || 0))} className={fieldClass} />
          </label>
        </div>
        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={pickup} onChange={(event) => setPickup(event.target.checked)} className="size-5 accent-[#ff0030]" />
          Collect from and return to our office in Nairobi
        </label>
        <p className="mt-3 text-xs leading-5 text-neutral-500">
          {scanRates.walkIn.label}: {formatKes(scanRates.walkIn.perPageKes)} a page. From {BULK_SCAN_FROM_PAGES.toLocaleString("en-KE")} pages: {formatKes(scanRates.bulk.perPageKes)} a page, searchable PDF and named files. Pickup is free from {FREE_PICKUP_FROM_PAGES.toLocaleString("en-KE")} pages.
        </p>
      </div>

      <div className="flex flex-col rounded-2xl bg-neutral-950 p-5 text-white sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ff6b84]">Estimate</p>
        <p className="mt-2 font-mono text-4xl font-bold tabular-nums" aria-live="polite">{formatKes(quote.totalKes)}</p>
        <dl className="mt-4 space-y-2 text-sm text-neutral-300">
          <div className="flex justify-between gap-3"><dt>Rate per A4 page</dt><dd className="font-mono tabular-nums">{formatKes(quote.a4Rate)}</dd></div>
          {quote.largeKes > 0 && <div className="flex justify-between gap-3"><dt>Large pages</dt><dd className="font-mono tabular-nums">{formatKes(quote.largeKes)}</dd></div>}
          <div className="flex justify-between gap-3"><dt>Pickup and return</dt><dd className="font-mono tabular-nums">{pickup ? (quote.pickupKes ? formatKes(quote.pickupKes) : "Free") : "Not needed"}</dd></div>
          <div className="flex justify-between gap-3"><dt>Ready in</dt><dd>{quote.workingDays} working day{quote.workingDays === 1 ? "" : "s"}</dd></div>
        </dl>
        {quote.boxesFreed >= 1 && (
          <p className="mt-4 rounded-xl bg-white/10 p-3 text-xs leading-5 text-neutral-200">
            That&apos;s about {quote.boxesFreed} archive box{quote.boxesFreed === 1 ? "" : "es"} of paper turned into files you can search in seconds.
          </p>
        )}
        {!quote.bulk && toBulk > 0 && toBulk < 500 && (
          <p className="mt-3 rounded-xl bg-white/10 p-3 text-xs leading-5 text-neutral-200">Add {toBulk} pages and the whole job drops to {formatKes(scanRates.bulk.perPageKes)} a page.</p>
        )}
        <a href={`${whatsappBase}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex h-12 items-center justify-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white sm:mt-6">
          Book a scanning job
        </a>
      </div>
    </div>
  );
}
