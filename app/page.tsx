import { servicePriceLabel, services } from "@/lib/printshop/services";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/store/ProductCard";
import { business, pickup } from "@/lib/config";
import { productBySlug, shopGroups } from "@/lib/printshop/catalog";
import { groupImage } from "@/lib/printshop/images";
import { formatKes, FREE_DELIVERY_FROM_KES, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES, turnaroundChoices } from "@/lib/printshop/pricing";
import { solutions } from "@/lib/printshop/solutions";
import { towns } from "@/lib/printshop/towns";
import { faqJsonLd, shopFaqs } from "@/lib/seo";
import { whatsappDisplay, whatsappHref } from "@/lib/whatsapp";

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

// Year-end gifting is the busiest season for diaries and executive sets.
const featuredGiftSlugs = [
  "branded-2027-diary",
  "pp-gs-04-executive-set-gf030",
  "pp-gs-01-executive-set-014",
  "pp-dw-01-stanley-style-tumbler-1-2-l-tm39",
  "pp-dw-11-thermal-flask-tf17",
  "pp-te-05-power-bank-10-000-mah-pb010",
  "pp-pn-01-metal-pen-mp07",
  "pp-bg-02-jute-bag-jb007-landscape",
];

const featuredGifts = featuredGiftSlugs.flatMap((slug) => {
  const product = productBySlug(slug);
  return product ? [product] : [];
});

const featured = featuredSlugs.flatMap((slug) => {
  const product = productBySlug(slug);
  return product ? [product] : [];
});

const standardTurnaround = turnaroundChoices[0].label.replace(/^Standard · /, "");

const finderShortcuts = [
  { href: "/find?who=business&need=launch", label: "Opening a shop" },
  { href: "/find?who=company&need=gifts", label: "Staff gifts" },
  { href: "/find?who=school&need=newyear", label: "New school term" },
  { href: "/find?who=sacco&need=meeting", label: "AGM" },
];

const tiles = [
  { href: "/category/business-cards", label: "Business cards", hint: "Thick art card, short runs" },
  { href: "/category/banners", label: "Banners", hint: "Roll-ups, vinyl, backdrops" },
  { href: "/category/apparel", label: "Apparel", hint: "T-shirts, hoodies, jackets" },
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
          <div className="relative overflow-hidden rounded-2xl shadow-2xl sm:h-[400px] sm:rounded-[2rem] md:h-[480px] md:rounded-[3rem]">
            <Image src={groupImage["business-cards"]} alt="Business cards printed by ProPrint in Nairobi" fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/30 sm:bg-gradient-to-r sm:from-black/80 sm:via-black/35 sm:to-transparent" />
            {/* Content sets the height on phones, so long copy never squeezes the button out of the card. */}
            <div className="relative flex h-full max-w-2xl flex-col justify-end px-5 pb-6 pt-24 text-white sm:justify-center sm:px-10 sm:pb-8 sm:pt-8 md:px-16">
              <span className="mb-4 w-fit rounded-lg bg-[#ff0030] px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.2em]">Nairobi press</span>
              <h1 className="font-display text-[2.15rem] font-medium leading-[0.98] tracking-tight sm:text-6xl">Online printing in Kenya, made to order.</h1>
              <p className="mt-4 max-w-sm text-sm font-medium leading-relaxed text-white/80 sm:text-lg">Business cards, banners, T-shirts and packaging, printed in Nairobi and delivered across Kenya. The price is on the product. You pay by M-Pesa.</p>
              <Link href="/shop" className="mt-6 inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-8 text-xs font-black uppercase tracking-widest text-neutral-950 sm:w-fit">
                Shop now <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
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

      <section id="pricing" className="mx-auto mb-8 max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {tiles.map((tile) => (
            <Link key={tile.href} href={tile.href} className="group flex min-h-16 items-center justify-between rounded-2xl border border-neutral-100 bg-[#fff8f8] px-5 py-4 transition hover:border-red-200 hover:bg-white">
              <span>
                <span className="block text-sm font-black tracking-tight text-neutral-950">{tile.label}</span>
                <span className="text-[11px] font-medium text-neutral-500">{tile.hint}</span>
              </span>
              <span className="text-[#ff0030] transition group-hover:translate-x-0.5" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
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
      </section>

      <section className="mx-auto mb-10 max-w-7xl px-4 sm:px-8 lg:px-12" aria-labelledby="what-we-do-heading">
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

      <section className="mx-auto mb-8 max-w-7xl px-4 sm:px-8 lg:hidden lg:px-12" aria-labelledby="mobile-categories-heading">
        <div className="mb-4 flex items-end justify-between">
          <h2 id="mobile-categories-heading" className="text-lg font-black tracking-tight">Categories</h2>
          <Link href="/shop" className="-my-3 py-3 text-xs font-bold text-[#ff0030]">All →</Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {shopGroups.map((group) => (
            <Link key={group.slug} href={`/category/${group.slug}`} className="flex min-h-12 items-center rounded-2xl border border-neutral-100 bg-neutral-50 px-4 py-3 text-xs font-bold text-neutral-700 hover:border-red-200">
              <span className="truncate">{group.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-4 pb-16 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="hidden w-1/4 shrink-0 lg:block">
            <div className="sticky top-36 overflow-hidden rounded-3xl border border-neutral-100 bg-white shadow-sm">
              <div className="border-b border-neutral-100 bg-neutral-50/80 p-6">
                <h2 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest">
                  <span className="size-2 rounded-full bg-[#ff0030]" aria-hidden="true" />
                  Categories
                </h2>
              </div>
              <nav className="p-2">
                <ul className="space-y-1">
                  {shopGroups.map((group) => (
                    <li key={group.slug}>
                      <Link href={`/category/${group.slug}`} className="block rounded-2xl px-4 py-3 text-sm font-bold text-neutral-600 hover:bg-[#fff5f6] hover:text-[#ff0030]">{group.label}</Link>
                    </li>
                  ))}
                  <li className="mt-2 border-t border-neutral-100 pt-2">
                    <Link href="/shop" className="block rounded-2xl border border-dashed border-red-200 px-4 py-3 text-xs font-black uppercase tracking-widest text-[#ff0030] hover:bg-[#fff5f6]">Shop all products</Link>
                  </li>
                </ul>
              </nav>
              <div className="bg-[#fff5f6] p-6">
                <p className="text-[11px] font-bold uppercase tracking-tight text-[#ff0030]">Need a file checked?</p>
                <a href={whatsappHref("Hello ProPrint, I have a question before I order.")} className="mt-1 block text-xs text-neutral-600" target="_blank" rel="noopener noreferrer">WhatsApp {whatsappDisplay()}</a>
              </div>
            </div>
          </aside>
          <div className="min-w-0 flex-1">
            <div className="mb-5 flex items-end justify-between">
              <h2 className="text-lg font-black tracking-tight sm:text-2xl">Featured</h2>
              <Link href="/shop" className="-my-3 py-3 text-xs font-bold text-[#ff0030]">All products</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
              {featured.map((product) => <ProductCard key={product.slug} product={product} />)}
            </div>
            <div className="mb-5 mt-12 flex items-end justify-between">
              <div>
                <h2 className="text-lg font-black tracking-tight sm:text-2xl">Featured corporate gifts</h2>
                <p className="mt-1 text-xs text-neutral-500 sm:text-sm">Priced with your logo on it, delivered across Kenya.</p>
              </div>
              <Link href="/corporate-gifts" className="-my-3 shrink-0 py-3 text-xs font-bold text-[#ff0030]">All gifts</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
              {featuredGifts.map((product) => <ProductCard key={product.slug} product={product} />)}
            </div>
          </div>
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
