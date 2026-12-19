import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { business, pickup } from "@/lib/config";
import { GiftShelfRow } from "@/components/gifts/GiftShelfRow";
import { allGiftShelves } from "@/lib/printshop/gift-shelves";
import { gifts } from "@/lib/printshop/gifts";
import { FREE_DELIVERY_FROM_KES, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES, formatKes } from "@/lib/printshop/pricing";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const description = `${gifts.length} branded corporate gifts in Kenya: executive gift sets, thermal mugs, flasks, power banks, pens, jute bags and more, priced with your logo.`;

export const metadata: Metadata = {
  title: "Branded Corporate Gifts in Kenya: Gift Sets, Mugs, Power Banks",
  description,
  alternates: { canonical: "/corporate-gifts" },
  openGraph: { title: "Branded Corporate Gifts | ProPrint", description, url: "/corporate-gifts", images: [{ url: gifts[0].image, alt: "Branded executive gift set" }] },
};

const faqs = [
  { q: "What does the price include?", a: "The item with your logo printed or engraved in one position. In gift sets, every item in the box is branded. Extra positions, names and gift boxing are quoted on request." },
  { q: "Is there a minimum order?", a: "No. Every gift can be ordered from a single piece." },
  { q: "How long does branding take?", a: "About 3 business days after you approve the logo proof." },
  { q: "Do you deliver outside Nairobi?", a: `Yes, to every county. Delivery is ${formatKes(NAIROBI_DELIVERY_KES)} in Nairobi and ${formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} elsewhere, free over ${formatKes(FREE_DELIVERY_FROM_KES)}. You can also collect at ${pickup.address}.` },
];

export default function CorporateGiftsPage() {
  const shelves = allGiftShelves();
  const categories = shelves.filter((shelf) => shelf.kind === "category");
  const budgets = shelves.filter((shelf) => shelf.kind === "budget");
  const occasions = shelves.filter((shelf) => shelf.kind === "occasion");
  const newIn = shelves.find((shelf) => shelf.kind === "new");
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Corporate gifts", path: "/corporate-gifts" }]), faqJsonLd(faqs)]} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / Corporate gifts</nav>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium tracking-tight sm:text-5xl">Branded corporate gifts</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
        {gifts.length} gifts for staff, clients and events. Every price includes your logo, and we deliver across Kenya.
      </p>
      <a href={whatsappHref("Hello ProPrint, I'd like a quote for branded corporate gifts.")} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 items-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white">
        Get a quote on WhatsApp
      </a>
      <section aria-labelledby="by-budget" className="pt-10">
        <h2 id="by-budget" className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">Shop by budget per person</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {budgets.map((shelf) => (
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
      </section>

      <section aria-labelledby="by-occasion" className="pt-10">
        <h2 id="by-occasion" className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">Shop by occasion</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {occasions.map((shelf) => (
            <li key={shelf.slug}>
              <Link href={`/corporate-gifts/${shelf.slug}`} className="group relative block overflow-hidden rounded-2xl border border-neutral-200 bg-white hover:border-red-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={(shelf.cover ?? shelf.items[0]).image} alt="" loading="lazy" className="aspect-[4/3] w-full bg-white object-contain" />
                <div className="border-t border-neutral-100 p-3 sm:p-4">
                  <span className="block text-sm font-black leading-snug text-neutral-950 sm:text-base">{shelf.title}</span>
                  <span className="text-xs text-neutral-500">{shelf.items.length} gifts</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {newIn && <GiftShelfRow shelf={newIn} />}

      <nav aria-label="Gift categories" className="-mx-4 mt-10 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {categories.map((shelf) => (
          <a key={shelf.slug} href={`#${shelf.slug}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-neutral-200 px-4 text-sm font-bold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">
            {shelf.title}
          </a>
        ))}
      </nav>
      {categories.map((shelf) => <GiftShelfRow key={shelf.slug} shelf={shelf} />)}

      <section className="mt-14 grid gap-6 rounded-3xl bg-[#fff5f6] p-6 sm:p-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">How ordering works</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-neutral-700">
            <li>Pick a gift, colour and quantity, and add it to your cart.</li>
            <li>Upload your logo at checkout. We send a proof showing it on the item.</li>
            <li>Approve and pay by M-Pesa Paybill <span className="font-mono tabular-nums">{business.paybill}</span>.</li>
            <li>Collect at {pickup.address} or get delivery to any county.</li>
          </ol>
          <p className="mt-4 text-sm text-neutral-600">Need diaries too? See our <Link href="/diaries" className="font-bold text-neutral-900 underline">2027 diaries</Link>.</p>
        </div>
        <dl className="space-y-4">
          {faqs.map((faq) => (
            <div key={faq.q}>
              <dt className="font-bold text-neutral-950">{faq.q}</dt>
              <dd className="mt-1 text-sm leading-6 text-neutral-600">{faq.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
