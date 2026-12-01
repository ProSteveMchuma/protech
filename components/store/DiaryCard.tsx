"use client";

import { useState } from "react";
import { diaryColourHex, type DiaryStyle } from "@/lib/printshop/diaries";
import { formatKes } from "@/lib/printshop/pricing";

export function DiaryCard({ style, priceKes, orderHref }: { style: DiaryStyle; priceKes: number | null; orderHref: string }) {
  const [active, setActive] = useState(0);
  const photo = style.photos[active];
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="relative" style={{ aspectRatio: "4 / 3", backgroundColor: photo.bg }}>
        {/* Plain img: image optimisation is off on this project. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.src} alt={`${style.size} ${style.name} 2027 diary`} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
        <span className="absolute left-3 top-3 rounded-md bg-[#ff0030] px-2 py-1 text-[11px] font-black tracking-widest text-white">{style.size}</span>
      </div>
      {style.photos.length > 1 && (
        <div className="flex gap-2 px-4 pt-3" role="group" aria-label="More photos">
          {style.photos.map((item, index) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Photo ${index + 1} of ${style.photos.length}`}
              aria-pressed={index === active}
              className={`h-11 w-14 overflow-hidden rounded-lg border-2 ${index === active ? "border-[#ff0030]" : "border-transparent"}`}
              style={{ backgroundColor: item.bg }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-base font-black tracking-tight text-neutral-950">{style.name}</h3>
          <span className="whitespace-nowrap font-mono text-xs text-neutral-500">{style.code}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {style.colours.map((colour) => (
            <span key={colour} title={colour} className="h-3.5 w-3.5 rounded-full ring-1 ring-neutral-300" style={{ backgroundColor: diaryColourHex[colour] }} />
          ))}
          <span className="ml-1 text-xs text-neutral-600">{style.colours.join(", ")}</span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          {priceKes !== null && (
            <p>
              <span className="font-mono text-lg font-bold tabular-nums text-[#ff0030]">{formatKes(priceKes)}</span>
              <span className="block text-xs text-neutral-500">each, logo branded</span>
            </p>
          )}
          <a href={orderHref} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-xl border border-neutral-300 px-4 text-xs font-black uppercase tracking-widest text-neutral-900 hover:border-[#ff0030] hover:text-[#ff0030]">
            Order
          </a>
        </div>
      </div>
    </article>
  );
}
