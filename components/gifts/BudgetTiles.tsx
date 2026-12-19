import Link from "next/link";
import type { GiftShelf } from "@/lib/printshop/gift-shelves";

/** Four budget-per-person tiles, each with three thumbnails from its shelf. */
export function BudgetTiles({ shelves }: { shelves: GiftShelf[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {shelves.map((shelf) => (
        <li key={shelf.slug}>
          <Link href={`/corporate-gifts/${shelf.slug}`} className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-3 hover:border-red-200 sm:p-4">
            <div className="grid grid-cols-3 gap-1">
              {shelf.items.slice(0, 3).map((gift) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={gift.code} src={gift.image} alt="" loading="lazy" className="aspect-square w-full rounded-lg bg-white object-contain" />
              ))}
            </div>
            <span className="mt-3 text-sm font-black leading-snug text-neutral-950 sm:text-base">{shelf.title}</span>
            <span className="mt-auto pt-1 text-xs text-neutral-500">{shelf.items.length} gifts</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
