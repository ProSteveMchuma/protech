import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { business, pickup } from "@/lib/config";
import { GIFT_VOLUME_DISCOUNTS, giftCategories, gifts, giftSlug } from "@/lib/printshop/gifts";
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
  { q: "Is there a minimum order?", a: "Yes, each gift shows its minimum: 50 pieces for pens, lanyards and other small giveaways, 20 or 10 for mid-priced items, and one piece for every executive gift set and other items from KES 3,000." },
  { q: "Do you give discounts on large orders?", a: `Yes, on the whole line once you order enough of one item: ${GIFT_VOLUME_DISCOUNTS.map((band) => `${band.percent}% off from ${band.minQty} pieces`).join(", ")}. The cart applies it automatically.` },
  { q: "How long does branding take?", a: "About 3 business days after you approve the logo proof." },
  { q: "Do you deliver outside Nairobi?", a: `Yes, to every county. Delivery is ${formatKes(NAIROBI_DELIVERY_KES)} in Nairobi and ${formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} elsewhere, free over ${formatKes(FREE_DELIVERY_FROM_KES)}. You can also collect at ${pickup.address}.` },
];

export default function CorporateGiftsPage() {
  const groups = giftCategories.map((category) => ({ ...category, items: gifts.filter((gift) => gift.category === category.slug) })).filter((group) => group.items.length);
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
      <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
        <span className="rounded-full bg-neutral-950 px-3 py-1.5 text-white">Volume discounts</span>
        {GIFT_VOLUME_DISCOUNTS.map((band) => (
          <span key={band.minQty} className="rounded-full bg-[#fff5f6] px-3 py-1.5 text-[#ff0030]">{band.minQty}+ pcs: {band.percent}% off</span>
        ))}
      </div>
      <nav aria-label="Gift categories" className="mt-8 flex gap-2 overflow-x-auto pb-2">
        {groups.map((group) => (
          <a key={group.slug} href={`#${group.slug}`} className="shrink-0 rounded-full border border-neutral-200 px-4 py-2 text-sm font-bold text-neutral-700 hover:border-[#ff0030] hover:text-[#ff0030]">{group.title}</a>
        ))}
      </nav>

      {groups.map((group) => (
        <section key={group.slug} id={group.slug} className="scroll-mt-24 pt-12">
          <h2 className="font-display text-3xl font-medium tracking-tight">{group.title}</h2>
          <p className="mt-2 max-w-2xl text-neutral-600">{group.blurb}</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {group.items.map((gift) => (
              <li key={gift.code}>
                <Link href={`/product/${giftSlug(gift)}`} className="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white hover:border-red-200">
                  <div className="relative bg-neutral-50" style={{ aspectRatio: "1 / 1" }}>
                    {/* Plain img: image optimisation is off on this project. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={gift.image} alt={gift.name} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
                  </div>
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <span className="font-mono text-[11px] text-neutral-500">{gift.code}</span>
                    <h3 className="mt-1 text-sm font-black leading-snug text-neutral-950">{gift.name}</h3>
                    {gift.colours && <p className="mt-1 text-xs text-neutral-500">{gift.colours}</p>}
                    <div className="mt-auto pt-3">
                      <p className="font-mono text-base font-bold tabular-nums text-[#ff0030]">{formatKes(gift.priceKes)}</p>
                      <p className="text-[11px] text-neutral-500">each, with your logo · min {gift.moq} pc{gift.moq === 1 ? "" : "s"}</p>
                      <span className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl border border-neutral-300 text-xs font-black uppercase tracking-widest text-neutral-900">Order</span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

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
