import Link from "next/link";
import { giftSlug, type Gift } from "@/lib/printshop/gifts";
import { formatKes } from "@/lib/printshop/pricing";

export function GiftCard({ gift, isNew = false }: { gift: Gift; isNew?: boolean }) {
  return (
    <Link href={`/product/${giftSlug(gift)}`} className="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white hover:border-red-200">
      <div className="relative bg-white" style={{ aspectRatio: "1 / 1" }}>
        {/* Plain img: image optimisation is off on this project. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={gift.image} alt={gift.name} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
        {isNew && <span className="absolute right-2 top-2 rounded-full bg-[#ff0030] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">New</span>}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="text-sm font-black leading-snug text-neutral-950">{gift.name}</h3>
        {gift.colours && <p className="mt-1 line-clamp-1 text-xs text-neutral-500">{gift.colours}</p>}
        <div className="mt-auto pt-3">
          <p className="font-mono text-base font-bold tabular-nums text-[#ff0030]">{formatKes(gift.priceKes)}</p>
          <p className="text-[11px] text-neutral-500">each, with your logo</p>
        </div>
      </div>
    </Link>
  );
}

/** Width of a card inside a GiftRail: two and a bit on a phone, five on a desktop. */
export const railItem = "w-[44%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18.5%]";
