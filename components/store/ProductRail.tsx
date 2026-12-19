import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { railItem } from "@/components/gifts/GiftCard";
import { GiftRail } from "@/components/gifts/GiftRail";
import { ProductCard } from "@/components/store/ProductCard";
import type { CatalogProduct } from "@/lib/printshop/catalog";

/** A titled swipe row of catalogue products with a link to see the rest. */
export function ProductRail({ id, title, blurb, href, products, total }: { id: string; title: string; blurb?: string; href: string; products: CatalogProduct[]; total?: number }) {
  const count = total ?? products.length;
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 pt-10">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 id={`${id}-h`} className="font-display text-2xl font-medium tracking-tight sm:text-3xl">{title}</h2>
          {blurb && <p className="mt-1 max-w-2xl text-sm text-neutral-600">{blurb}</p>}
        </div>
        <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-[#ff0030]">
          All {count}<ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="mt-4">
        <GiftRail label={title}>
          {products.map((product) => <li key={product.slug} className={railItem}><ProductCard product={product} /></li>)}
        </GiftRail>
      </div>
    </section>
  );
}
