import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GiftCard, railItem } from "@/components/gifts/GiftCard";
import { GiftRail } from "@/components/gifts/GiftRail";
import { isNewGift, type GiftShelf } from "@/lib/printshop/gift-shelves";

const SHOWN = 10;

export function GiftShelfRow({ shelf }: { shelf: GiftShelf }) {
  const href = `/corporate-gifts/${shelf.slug}`;
  const more = shelf.items.length > SHOWN;
  return (
    <section id={shelf.slug} className="scroll-mt-24 pt-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-medium tracking-tight sm:text-3xl">{shelf.title}</h2>
          <p className="mt-1 max-w-2xl text-sm text-neutral-600">{shelf.blurb}</p>
        </div>
        <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-[#ff0030]">
          All {shelf.items.length}<ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="mt-4">
        <GiftRail label={shelf.title}>
          {shelf.items.slice(0, SHOWN).map((gift) => (
            <li key={gift.code} className={railItem}><GiftCard gift={gift} isNew={shelf.kind !== "new" && isNewGift(gift)} /></li>
          ))}
          {more && (
            <li className={railItem}>
              <Link href={href} className="flex h-full min-h-56 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-4 text-center hover:border-red-200">
                <span className="font-mono text-2xl font-bold tabular-nums text-neutral-950">+{shelf.items.length - SHOWN}</span>
                <span className="text-sm font-bold text-neutral-700">See all {shelf.items.length}</span>
                <ArrowRight className="size-5 text-[#ff0030]" />
              </Link>
            </li>
          )}
        </GiftRail>
      </div>
    </section>
  );
}
