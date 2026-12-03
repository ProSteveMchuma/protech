"use client";

import { useState } from "react";
import { DEPOSIT_PERCENT, quoteWebsite, webAddOns, webPackages, type WebAddOnId, type WebPackage } from "@/lib/printshop/services";
import { formatKes } from "@/lib/printshop/pricing";

export function WebsiteBuilder({ whatsappBase }: { whatsappBase: string }) {
  const [pkg, setPkg] = useState<WebPackage["slug"]>("business");
  const [addOns, setAddOns] = useState<Partial<Record<WebAddOnId, number>>>({});
  const [care, setCare] = useState(true);
  const [business, setBusiness] = useState("");
  const quote = quoteWebsite(pkg, addOns, care);

  function toggle(id: WebAddOnId) {
    setAddOns((current) => ({ ...current, [id]: current[id] ? 0 : 1 }));
  }

  const message = [
    `Hello ProPrint, I'd like a ${quote.pkg.name.toLowerCase()}${business ? ` for ${business}` : ""}.`,
    quote.extras.length ? `Extras: ${quote.extras.map((item) => (item.perUnit ? `${item.units} x ${item.label.toLowerCase()}` : item.label.toLowerCase())).join(", ")}.` : "",
    care ? "With the monthly care plan." : "",
    `Website estimate: ${formatKes(quote.buildKes)}.`,
  ].filter(Boolean).join("\n");

  return (
    <div className="grid gap-6 rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <p className="text-sm font-semibold">1. Pick a starting point</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {webPackages.map((item) => (
            <button key={item.slug} type="button" aria-pressed={pkg === item.slug} onClick={() => setPkg(item.slug)} className={`rounded-xl border p-3 text-left ${pkg === item.slug ? "border-[#ff0030] bg-[#fff5f6]" : "border-neutral-200"}`}>
              <span className="block text-sm font-black text-neutral-950">{item.name}</span>
              <span className="mt-1 block font-mono text-sm font-bold tabular-nums text-[#ff0030]">{formatKes(item.priceKes)}</span>
              <span className="mt-1 block text-xs text-neutral-500">Live in about {item.days} days</span>
            </button>
          ))}
        </div>

        <p className="mt-5 text-sm font-semibold">2. Add what you need</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {webAddOns.map((addOn) => (
            <div key={addOn.id} className={`flex min-h-12 items-center justify-between gap-2 rounded-xl border px-3 ${addOns[addOn.id] ? "border-[#ff0030] bg-[#fff5f6]" : "border-neutral-200"}`}>
              {addOn.perUnit ? (
                <>
                  <span className="text-sm font-semibold">{addOn.label} <span className="font-mono text-xs text-neutral-500">+{formatKes(addOn.priceKes)}</span></span>
                  <span className="flex items-center gap-1">
                    <button type="button" aria-label={`Fewer ${addOn.label.toLowerCase()}s`} onClick={() => setAddOns((c) => ({ ...c, [addOn.id]: Math.max(0, (c[addOn.id] ?? 0) - 1) }))} className="grid size-9 place-items-center rounded-lg border border-neutral-200 font-bold">−</button>
                    <span className="w-6 text-center font-mono text-sm tabular-nums">{addOns[addOn.id] ?? 0}</span>
                    <button type="button" aria-label={`More ${addOn.label.toLowerCase()}s`} onClick={() => setAddOns((c) => ({ ...c, [addOn.id]: Math.min(30, (c[addOn.id] ?? 0) + 1) }))} className="grid size-9 place-items-center rounded-lg border border-neutral-200 font-bold">+</button>
                  </span>
                </>
              ) : (
                <label className="flex w-full cursor-pointer items-center justify-between gap-2 py-2 text-sm font-semibold">
                  <span>{addOn.label} <span className="font-mono text-xs text-neutral-500">+{formatKes(addOn.priceKes)}</span></span>
                  <input type="checkbox" checked={Boolean(addOns[addOn.id])} onChange={() => toggle(addOn.id)} className="size-5 accent-[#ff0030]" />
                </label>
              )}
            </div>
          ))}
        </div>

        <label className="mt-4 flex min-h-11 items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={care} onChange={(event) => setCare(event.target.checked)} className="size-5 accent-[#ff0030]" />
          Care plan after year one: hosting, updates and backups
        </label>
        <label className="mt-3 block text-sm font-semibold">Business name (optional)
          <input value={business} onChange={(event) => setBusiness(event.target.value.slice(0, 80))} placeholder="e.g. Mama Njeri Bakery" className="mt-1 h-12 w-full rounded-xl border border-neutral-200 px-3 text-base focus:border-[#ff0030] focus:outline-none" />
        </label>
      </div>

      <div className="flex flex-col rounded-2xl bg-neutral-950 p-5 text-white sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ff6b84]">Your website</p>
        <p className="mt-2 font-mono text-4xl font-bold tabular-nums" aria-live="polite">{formatKes(quote.buildKes)}</p>
        <p className="mt-1 text-sm text-neutral-300">{DEPOSIT_PERCENT}% to start: <span className="font-mono tabular-nums">{formatKes(quote.depositKes)}</span>. Balance at launch.</p>
        <ul className="mt-4 space-y-1.5 text-sm text-neutral-300">
          {quote.pkg.includes.map((line) => <li key={line}>✓ {line}</li>)}
          {quote.extras.map((item) => <li key={item.id}>+ {item.perUnit ? `${item.units} x ` : ""}{item.label}</li>)}
        </ul>
        {care && <p className="mt-3 text-xs text-neutral-400">Then <span className="font-mono">{formatKes(quote.monthlyKes)}</span> a month from year two.</p>}
        <a href={`${whatsappBase}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex h-12 items-center justify-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white sm:mt-6">
          Start my website
        </a>
      </div>
    </div>
  );
}
