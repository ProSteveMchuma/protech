import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GiftCard } from "@/components/gifts/GiftCard";
import { JsonLd } from "@/components/JsonLd";
import { allGiftShelves, giftShelf, isNewGift, sortGifts, type GiftSort } from "@/lib/printshop/gift-shelves";
import { formatKes } from "@/lib/printshop/pricing";
import { breadcrumbJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const sorts: { value: GiftSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export function generateStaticParams() {
  return allGiftShelves().map((shelf) => ({ shelf: shelf.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ shelf: string }> }): Promise<Metadata> {
  const { shelf: slug } = await params;
  const shelf = giftShelf(slug);
  if (!shelf) return { title: "Corporate gifts" };
  const cheapest = Math.min(...shelf.items.map((gift) => gift.priceKes));
  const title = shelf.kind === "category" ? `Branded ${shelf.title.toLowerCase()} in Kenya` : `${shelf.title}: branded corporate gifts in Kenya`;
  const description = `${shelf.items.length} ${shelf.blurb.charAt(0).toLowerCase()}${shelf.blurb.slice(1)} From ${formatKes(cheapest)} each with your logo, delivered across Kenya.`;
  return {
    title,
    description,
    alternates: { canonical: `/corporate-gifts/${shelf.slug}` },
    openGraph: { title: `${shelf.title} | ProPrint`, description, url: `/corporate-gifts/${shelf.slug}`, images: [{ url: shelf.items[0].image, alt: shelf.title }] },
  };
}

export default async function GiftShelfPage({ params, searchParams }: { params: Promise<{ shelf: string }>; searchParams: Promise<{ sort?: string }> }) {
  const [{ shelf: slug }, { sort }] = await Promise.all([params, searchParams]);
  const shelf = giftShelf(slug);
  if (!shelf) notFound();
  const active: GiftSort = sorts.some((option) => option.value === sort) ? (sort as GiftSort) : "featured";
  const items = sortGifts(shelf.items, active);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Corporate gifts", path: "/corporate-gifts" }, { name: shelf.title, path: `/corporate-gifts/${shelf.slug}` }])} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
        <Link href="/">Home</Link> / <Link href="/corporate-gifts">Corporate gifts</Link> / {shelf.title}
      </nav>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">{shelf.title}</h1>
      <p className="mt-3 max-w-2xl leading-7 text-neutral-600">{shelf.blurb} {items.length} gifts, each priced with your logo.</p>

      <nav aria-label="Sort" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:px-0">
        {sorts.map((option) => (
          <Link
            key={option.value}
            href={option.value === "featured" ? `/corporate-gifts/${shelf.slug}` : `/corporate-gifts/${shelf.slug}?sort=${option.value}`}
            aria-current={option.value === active ? "true" : undefined}
            scroll={false}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-bold ${option.value === active ? "border-neutral-950 bg-neutral-950 text-white" : "border-neutral-200 text-neutral-700 hover:border-red-200"}`}
          >
            {option.label}
          </Link>
        ))}
      </nav>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {items.map((gift) => (
          <li key={gift.code}><GiftCard gift={gift} isNew={shelf.kind !== "new" && isNewGift(gift)} /></li>
        ))}
      </ul>

      <div className="mt-12 flex flex-col gap-3 rounded-3xl bg-[#fff5f6] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <p className="max-w-xl text-neutral-700">Not sure what fits your budget or numbers? Send us the occasion and how many people, and we will put a list together.</p>
        <a href={whatsappHref(`Hello ProPrint, I'm looking at ${shelf.title.toLowerCase()} on your website and would like a quote.`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 shrink-0 items-center justify-center rounded-2xl bg-[#ff0030] px-6 text-sm font-black text-white">
          Ask on WhatsApp
        </a>
      </div>
      <p className="mt-8 text-sm"><Link href="/corporate-gifts" className="font-bold text-neutral-900 underline">Back to all corporate gifts</Link></p>
    </div>
  );
}
