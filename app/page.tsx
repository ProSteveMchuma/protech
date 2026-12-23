import { serviceBySlug, servicePriceLabel, services } from "@/lib/printshop/services";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { BudgetTiles } from "@/components/gifts/BudgetTiles";
import { GiftShelfRow } from "@/components/gifts/GiftShelfRow";
import { ProductRail } from "@/components/store/ProductRail";
import { HeroCarousel, type HeroSlide } from "@/components/store/HeroCarousel";
import { merch } from "@/lib/printshop/merch";
import { business, pickup } from "@/lib/config";
import { productBySlug, products, productsInGroup, shopGroups } from "@/lib/printshop/catalog";
import { allGiftShelves } from "@/lib/printshop/gift-shelves";
import { gifts, giftSlug } from "@/lib/printshop/gifts";
import { groupImage, productImage } from "@/lib/printshop/images";
import { formatKes, shelfPriceLabel, FREE_DELIVERY_FROM_KES, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES, turnaroundChoices } from "@/lib/printshop/pricing";
import { solutions } from "@/lib/printshop/solutions";
import { towns } from "@/lib/printshop/towns";
import { faqJsonLd, shopFaqs } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const featuredSlugs = [
  "business-cards-printing",
  "flyers-printing",
  "roll-up-banner-printing",
  "branded-t-shirt",
  "pp-mg-06-classic-white-mug",
  "vinyl-sticker-printing",
  "letterheads-printing",
  "branded-kraft-bags",
];

const featured = featuredSlugs.flatMap((slug) => {
  const product = productBySlug(slug);
  return product ? [product] : [];
});

// Year-end gifting is the busiest season for diaries and executive sets.
const featuredGiftCodes = ["PP-GS-04", "PP-GS-16", "PP-GS-01", "PP-DW-01", "PP-DW-11", "PP-TE-05", "PP-PN-01", "PP-NB-11", "PP-BG-02", "PP-OR-01"];
const featuredGifts = [productBySlug("branded-2027-diary"), ...featuredGiftCodes.flatMap((code) => {
  const gift = gifts.find((item) => item.code === code);
  const product = gift ? productBySlug(giftSlug(gift)) : undefined;
  return product ? [product] : [];
})].filter((product) => product !== undefined);

// One row per print category, best known first; gifts have their own rows above.
const printRails = shopGroups
  .filter((group) => group.slug !== "corporate-gifts" && group.slug !== "merchandise")
  .map((group) => ({ ...group, items: productsInGroup(group.slug).slice(0, 10) }))
  .filter((rail) => rail.items.length);

const shelves = allGiftShelves();
const budgetGiftShelves = shelves.filter((shelf) => shelf.kind === "budget");
const newGifts = shelves.find((shelf) => shelf.kind === "new");

const fromLabel = (slug: string) => {
  const product = productBySlug(slug);
  if (!product) return undefined;
  const label = shelfPriceLabel(product);
  return `${label.price} ${label.detail}`;
};
const merchFrom = Math.min(...merch.map((item) => item.priceKes));
const giftsFrom = Math.min(...gifts.filter((gift) => gift.category === "gift-sets").map((gift) => gift.priceKes));

// The homepage leads with what we most want to sell this season, one slide each.
const heroSlides: HeroSlide[] = [
  {
    id: "christmas", tab: "Christmas gifts", kind: "showcase", festive: true, accent: "#c8102e",
    background: "radial-gradient(120% 120% at 80% 25%, #1f6b45 0%, #0d3b2a 55%, #06200f 100%)",
    images: ["/images/gifts/pp-gs-13.jpg", "/images/gifts/pp-gs-04.jpg", "/images/gifts/pp-gs-06.jpg"],
    eyebrow: "Merry Christmas", title: "Christmas gifts with your logo.",
    body: "Boxed executive sets, flasks, mugs and notebooks for staff and clients, branded in Nairobi and delivered across Kenya.",
    cta: { label: "Shop Christmas gifts", href: "/corporate-gifts/staff-christmas" }, price: `Sets from ${formatKes(giftsFrom)}`,
  },
  {
    id: "print", tab: "Printing", kind: "photo", primary: true, image: groupImage["business-cards"],
    eyebrow: "Nairobi press", title: "Online printing in Kenya, made to order.",
    body: "Business cards, banners, T-shirts and packaging, printed in Nairobi and delivered across Kenya. The price is on the product. You pay by M-Pesa.",
    cta: { label: "Shop now", href: "/shop" }, price: fromLabel("business-cards-printing"),
  },
  {
    id: "merch", tab: "Kamba Nation merch", kind: "showcase", accent: "#ff0030",
    background: "radial-gradient(120% 120% at 80% 30%, #3a1d14 0%, #120c0a 60%)",
    images: ["/images/merch/kn-06-2.jpg", "/images/merch/kn-12-7.jpg", "/images/merch/kn-05-2.jpg"],
    eyebrow: "New · Merchandise", title: "Wear the tribe.",
    body: "Kamba Nation T-shirts, hoodies and tracksuits on heavy fabric, or your own design on the same hoodie.",
    cta: { label: "Shop merch", href: "/merchandise" }, price: `From ${formatKes(merchFrom)}`,
  },
  {
    id: "gifts", tab: "Corporate gifts", kind: "showcase", accent: "#0f5132",
    background: "radial-gradient(120% 120% at 80% 30%, #ff4766 0%, #c8001f 55%, #7a0013 100%)",
    images: ["/images/gifts/pp-gs-04.jpg", "/images/gifts/pp-gs-16.jpg", "/images/gifts/pp-gs-07.jpg"],
    eyebrow: "Year-end gifting", title: "Gifts they keep on the desk.",
    body: `${gifts.length} branded gifts and executive sets, shopped by budget per person, with your logo in the price.`,
    cta: { label: "Shop gifts", href: "/corporate-gifts" }, price: `Sets from ${formatKes(giftsFrom)}`,
  },
  {
    id: "diaries", tab: "2027 diaries", kind: "photo", image: productImage({ slug: "branded-2027-diary", group: "stationery" }),
    eyebrow: "Ready for January", title: "Your 2027 diary, with your logo.",
    body: "A5, B5 and A4 executive diaries in the colours we have in stock, branded in Nairobi.",
    cta: { label: "Order diaries", href: "/diaries" }, price: fromLabel("branded-2027-diary"),
  },
  {
    id: "events", tab: "Banners & events", kind: "photo", image: groupImage.banners,
    eyebrow: "Events and launches", title: "Stand out at the event.",
    body: "Roll-up banners, backdrops, teardrops and tent cards, printed and delivered before the date.",
    cta: { label: "Shop banners", href: "/category/banners" }, price: fromLabel("roll-up-banner-printing"),
  },
  {
    id: "web", tab: "Websites", kind: "browser", accent: "#ff0030",
    background: "radial-gradient(120% 120% at 85% 20%, #2b2f6b 0%, #11132b 65%)",
    eyebrow: "Digital services", title: "A website that takes M\u2011Pesa.",
    body: "Business sites and online shops, built, hosted and looked after for you.",
    cta: { label: "See packages", href: "/web-design" }, price: servicePriceLabel(serviceBySlug("web-design")),
  },
];

const standardTurnaround = turnaroundChoices[0].label.replace(/^Standard · /, "");

const finderShortcuts = [
  { href: "/find?who=business&need=launch", label: "Opening a shop" },
  { href: "/find?who=company&need=gifts", label: "Staff gifts" },
  { href: "/find?who=school&need=newyear", label: "New school term" },
  { href: "/find?who=sacco&need=meeting", label: "AGM" },
];

const linkClass = "font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2 hover:text-[#ff0030]";

export default function HomePage() {
  const faqs = shopFaqs();
  return (
    <div>
      <JsonLd data={faqJsonLd(faqs)} />
      <section className="bg-white py-3 sm:py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <p className="mb-3 text-[11px] font-black uppercase tracking-[0.2em] text-[#ff0030]">ProPrint · Online printing in Nairobi</p>
          <HeroCarousel slides={heroSlides} />
        </div>
      </section>

      <section className="mx-auto mb-4 max-w-7xl px-4 sm:px-8 lg:px-12" aria-labelledby="finder-h">
        <div className="rounded-2xl border border-red-100 bg-white p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-5">
          <div>
            <p id="finder-h" className="text-base font-black tracking-tight text-neutral-950">Not sure what to print?</p>
            <p className="text-xs text-neutral-500">Tap who you are and get a ready kit with prices.</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 sm:mt-0">
            {finderShortcuts.map((item) => (
              <Link key={item.href} href={item.href} className="inline-flex h-10 items-center rounded-xl border border-neutral-200 px-3 text-xs font-bold text-neutral-800 hover:border-red-200 hover:text-[#ff0030]">{item.label}</Link>
            ))}
            <Link href="/find" className="inline-flex h-10 items-center rounded-xl bg-[#ff0030] px-4 text-xs font-black uppercase tracking-widest text-white">Find my kit →</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-8 lg:px-12" aria-labelledby="shop-by-category">
        <h2 id="shop-by-category" className="sr-only">Shop by category</h2>
        <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 lg:grid-cols-10">
          {shopGroups.map((group) => (
            <li key={group.slug} className="w-[22%] shrink-0 snap-start sm:w-auto">
              <Link href={group.slug === "corporate-gifts" ? "/corporate-gifts" : group.slug === "merchandise" ? "/merchandise" : `/category/${group.slug}`} className="group flex flex-col items-center gap-2 text-center">
                <span className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-neutral-100 bg-[#f8f6f4]">
                  <Image src={groupImage[group.slug]} alt="" fill sizes="120px" className={`transition duration-500 group-hover:scale-105 ${group.slug === "corporate-gifts" ? "object-contain" : "object-cover"}`} />
                </span>
                <span className="line-clamp-2 text-[11px] font-bold leading-tight text-neutral-800 group-hover:text-[#ff0030] sm:text-xs">{group.nav}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <ProductRail id="best-sellers" title="Best sellers" blurb="What Nairobi businesses order most. The price is on the product." href="/shop" products={featured} total={products.length} />

        <section aria-labelledby="gift-budget-h" className="pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">Corporate gifts</p>
              <h2 id="gift-budget-h" className="mt-1 font-display text-2xl font-medium tracking-tight sm:text-3xl">Gifts by budget per person</h2>
              <p className="mt-1 text-sm text-neutral-600">{gifts.length} gifts, each priced with your logo on it.</p>
            </div>
            <Link href="/corporate-gifts" className="inline-flex min-h-11 shrink-0 items-center text-sm font-bold text-[#ff0030]">All gifts →</Link>
          </div>
          <div className="mt-4"><BudgetTiles shelves={budgetGiftShelves} /></div>
        </section>
        <ProductRail id="gift-picks" title="Popular corporate gifts" blurb="Executive sets, flasks, power banks and pens for staff and clients." href="/corporate-gifts" products={featuredGifts} total={gifts.length} />
        <ProductRail id="merch" title="Kamba Nation merch" blurb="T-shirts, hoodies and tracksuits on heavy fabric, or your own design." href="/merchandise" products={productsInGroup("merchandise")} />

        {printRails.map((rail) => (
          <ProductRail key={rail.slug} id={rail.slug} title={rail.label} blurb={rail.summary} href={`/category/${rail.slug}`} products={rail.items} />
        ))}

        {newGifts && <GiftShelfRow shelf={newGifts} />}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 basis-full text-xs leading-relaxed text-neutral-500 sm:basis-auto sm:flex-1">
            <span>Standard turnaround {standardTurnaround}</span>
            <span className="mx-2">·</span>
            <span>Paybill <span className="font-mono tabular-nums text-neutral-950">{business.paybill}</span></span>
            <span className="mx-2">·</span>
            Delivery {formatKes(NAIROBI_DELIVERY_KES)} Nairobi, {formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} other counties, free over {formatKes(FREE_DELIVERY_FROM_KES)}
            <span className="mx-2">·</span>
            Collect at {pickup.address}
          </p>
          <Link href="/shop" className="-my-3 py-3 text-xs font-black uppercase tracking-widest text-[#ff0030]">Browse all</Link>
        </div>
      </div>

      <section className="mx-auto mb-12 mt-14 max-w-7xl px-4 sm:px-8 lg:px-12" aria-labelledby="what-we-do-heading">
        <div className="rounded-3xl bg-neutral-950 p-5 text-white sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#ff6b84]">One team, eight services</p>
              <h2 id="what-we-do-heading" className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">What we do</h2>
            </div>
            <Link href="/business-services" className="-my-3 py-3 text-xs font-black uppercase tracking-widest text-[#ff6b84]">Compare all →</Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            {[
              { href: "/shop", title: "Printing", price: "Cards, flyers, banners, apparel" },
              { href: "/corporate-gifts", title: "Corporate gifts", price: "Logo included in the price" },
              { href: "/diaries", title: "2027 diaries", price: "A4, B5 and A5 with your logo" },
              ...services.map((service) => ({ href: service.href, title: service.title, price: servicePriceLabel(service) })),
            ].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex h-full min-h-24 flex-col justify-between rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10">
                  <span className="text-base font-black leading-tight sm:text-lg">{item.title}</span>
                  <span className="mt-2 text-xs leading-5 text-neutral-300">{item.price}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-neutral-100 bg-[#fffafa]" aria-labelledby="services-heading">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 lg:grid-cols-2 lg:px-12">
          <div>
            <h2 id="services-heading" className="font-display text-3xl font-medium tracking-tight">Printing and branding services in Kenya</h2>
            <p className="mt-4 leading-7 text-neutral-600">
              ProPrint is an online print shop run by {business.name}, printing in Nairobi since 2018 and delivering to all 47 counties. Order <Link href="/category/business-cards" className={linkClass}>business card printing</Link>, <Link href="/category/flyers-posters" className={linkClass}>flyers and posters</Link>, <Link href="/category/banners" className={linkClass}>roll-up banners</Link>, <Link href="/category/apparel" className={linkClass}>T-shirt printing</Link>, <Link href="/category/mugs-promo" className={linkClass}>branded mugs and corporate gifts</Link>, <Link href="/category/stickers-signage" className={linkClass}>stickers and car branding</Link> and <Link href="/category/stationery" className={linkClass}>letterheads and receipt books</Link>, with the price shown before you pay.
            </p>
            <p className="mt-4 leading-7 text-neutral-600">
              Organisations use us for {solutions.map((solution, index) => (
                <span key={solution.slug}>
                  {index > 0 && (index === solutions.length - 1 ? " and " : ", ")}
                  <Link href={`/solutions/${solution.slug}`} className={linkClass}>{solution.nav.toLowerCase()}</Link>
                </span>
              ))}.
            </p>
            <p className="mt-4 leading-7 text-neutral-600">
              We deliver to {towns.map((town, index) => (
                <span key={town.slug}>
                  {index > 0 && (index === towns.length - 1 ? " and " : ", ")}
                  <Link href={`/printing/${town.slug}`} className={linkClass}>{town.name}</Link>
                </span>
              ))}, and every other county.
            </p>
          </div>
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight">Common questions</h2>
            <dl className="mt-4 divide-y divide-neutral-100">
              {faqs.slice(0, 5).map((item) => (
                <div key={item.q} className="py-4">
                  <dt className="font-semibold text-neutral-950">{item.q}</dt>
                  <dd className="mt-1 text-sm leading-6 text-neutral-600">{item.a}</dd>
                </div>
              ))}
            </dl>
            <Link href="/print-on-demand" className="mt-2 inline-flex text-xs font-black uppercase tracking-widest text-[#ff0030]">How ordering works</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
