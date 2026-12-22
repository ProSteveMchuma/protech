import Link from "next/link";
import { formatKes } from "@/lib/printshop/pricing";
import { merchColours, merchSlug, type Merch } from "@/lib/printshop/merch";

export function MerchCard({ item }: { item: Merch }) {
  const colours = merchColours(item);
  return (
    <Link href={`/product/${merchSlug(item)}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white hover:border-red-200">
      <div className="relative bg-[#f6f4f1]" style={{ aspectRatio: "1 / 1" }}>
        {/* Plain img: image optimisation is off on this project. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.images[0]} alt={item.name} loading="lazy" className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        {item.images.length > 1 && (
          <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-neutral-700">{item.images.length} photos</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#ff0030]">{item.brand}</p>
        <h3 className="mt-1 text-sm font-black leading-snug text-neutral-950">{item.name}</h3>
        <p className="mt-1 line-clamp-1 text-xs text-neutral-500">{colours.length > 1 ? `${colours.length} colours · S to XXL` : "Sizes S to XXL"}</p>
        <p className="mt-auto pt-3 font-mono text-base font-bold tabular-nums text-neutral-950">{formatKes(item.priceKes)}</p>
      </div>
    </Link>
  );
}
