import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { productsInGroup, shopGroups } from "@/lib/printshop/catalog";
import { formatKes, FREE_DELIVERY_FROM_KES, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES, shelfOffer, shelfPriceLabel } from "@/lib/printshop/pricing";
import { servicePriceLabel, services } from "@/lib/printshop/services";
import { breadcrumbJsonLd, faqJsonLd, shareImage } from "@/lib/seo";

// Rebuilt daily so the year in the title turns over on 1 January without a deploy.
export const revalidate = 86400;

const year = new Date().getFullYear();
const description = "Printing prices in Kenya: business cards, flyers, banners, T-shirts, stickers, gifts and merch, with the starting price for every product we make.";

export const metadata: Metadata = {
  title: `Printing Prices in Kenya ${year}: Full Price List`,
  description,
  alternates: { canonical: "/prices" },
  openGraph: { title: `Printing prices in Kenya ${year} | ProPrint`, description, url: "/prices", images: [shareImage] },
};

// Every row comes from the live price book, so this page never drifts from the checkout.
const groups = shopGroups.map((group) => ({ ...group, items: productsInGroup(group.slug) })).filter((group) => group.items.length);

// The questions people type into Google, answered with the cheapest real offer in each group.
const askedAbout: { slug: (typeof shopGroups)[number]["slug"]; what: string }[] = [
  { slug: "business-cards", what: "business card printing" },
  { slug: "flyers-posters", what: "flyer printing" },
  { slug: "banners", what: "a roll-up banner" },
  { slug: "apparel", what: "T-shirt printing" },
  { slug: "stickers-signage", what: "sticker printing" },
];

function cheapest(slug: (typeof shopGroups)[number]["slug"]) {
  return productsInGroup(slug)
    .map((product) => ({ product, offer: shelfOffer(product) }))
    .filter((row): row is { product: (typeof row)["product"]; offer: NonNullable<(typeof row)["offer"]> } => row.offer !== null)
    .sort((a, b) => a.offer.totalKes - b.offer.totalKes)[0];
}

function priceFaqs() {
  const rows = askedAbout.flatMap(({ slug, what }) => {
    const hit = slug === "banners" ? productsInGroup(slug).map((product) => ({ product, offer: shelfOffer(product) })).find((row) => /roll-up/i.test(row.product.title) && row.offer) : cheapest(slug);
    if (!hit?.offer) return [];
    const { product, offer } = hit;
    const per = offer.quantity > 1 ? ` for ${offer.quantity.toLocaleString("en-KE")} pieces` : " each";
    return [{ q: `How much does ${what} cost in Kenya?`, a: `At ProPrint, ${product.title} starts from ${formatKes(offer.totalKes)}${per}. The exact price shows on the product page as you pick size, finish and quantity.` }];
  });
  rows.push({
    q: "How much is delivery?",
    a: `${formatKes(NAIROBI_DELIVERY_KES)} in Nairobi and ${formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} to the rest of Kenya, and free on orders over ${formatKes(FREE_DELIVERY_FROM_KES)}.`,
  });
  return rows;
}

export default function PricesPage() {
  const faqs = priceFaqs();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Price list", path: "/prices" }])} />
      <JsonLd data={faqJsonLd(faqs)} />
      <nav className="text-xs text-neutral-500"><Link href="/" className="hover:text-[#ff0030]">Home</Link> / Price list</nav>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-tight text-neutral-950 sm:text-5xl">Printing prices in Kenya, {year}</h1>
      <p className="mt-4 max-w-2xl text-neutral-600">The starting price of everything we make, taken from the same price book as checkout. Tap a product to choose size, finish and quantity and see your exact total before you pay by M-Pesa.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {groups.map((group) => (
          <a key={group.slug} href={`#${group.slug}`} className="inline-flex h-9 items-center rounded-xl border border-neutral-200 px-3 text-xs font-bold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">{group.label}</a>
        ))}
        <a href="#services" className="inline-flex h-9 items-center rounded-xl border border-neutral-200 px-3 text-xs font-bold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">Services</a>
      </div>

      {groups.map((group) => (
        <section key={group.slug} id={group.slug} className="mt-10 scroll-mt-24">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-black tracking-tight text-neutral-950">{group.label} prices</h2>
            <Link href={group.slug === "merchandise" ? "/merchandise" : group.slug === "corporate-gifts" ? "/corporate-gifts" : `/category/${group.slug}`} className="shrink-0 text-xs font-bold text-[#ff0030]">See all →</Link>
          </div>
          <table className="mt-3 w-full text-sm">
            <thead className="sr-only"><tr><th>Product</th><th>Starting price</th></tr></thead>
            <tbody className="divide-y divide-neutral-100">
              {group.items.map((product) => {
                const label = shelfPriceLabel(product);
                return (
                  <tr key={product.slug}>
                    <td className="py-2.5 pr-3"><Link href={`/product/${product.slug}`} className="font-medium text-neutral-900 hover:text-[#ff0030]">{product.title}</Link></td>
                    <td className="whitespace-nowrap py-2.5 text-right"><span className="font-mono font-bold tabular-nums text-neutral-950">{label.price}</span> <span className="text-xs text-neutral-500">{label.detail}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}

      <section id="services" className="mt-10 scroll-mt-24">
        <h2 className="text-xl font-black tracking-tight text-neutral-950">Service prices</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="sr-only"><tr><th>Service</th><th>Price</th></tr></thead>
          <tbody className="divide-y divide-neutral-100">
            {services.map((service) => (
              <tr key={service.slug}>
                <td className="py-2.5 pr-3"><Link href={service.href} className="font-medium text-neutral-900 hover:text-[#ff0030]">{service.title}</Link></td>
                <td className="py-2.5 text-right font-mono font-bold tabular-nums text-neutral-950">{servicePriceLabel(service)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="mt-12" aria-labelledby="price-faq">
        <h2 id="price-faq" className="text-xl font-black tracking-tight text-neutral-950">Common price questions</h2>
        <div className="mt-4 divide-y divide-neutral-100 rounded-2xl border border-neutral-200">
          {faqs.map((item) => (
            <details key={item.q} className="group p-4">
              <summary className="cursor-pointer list-none font-bold text-neutral-900">{item.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-10 rounded-2xl bg-neutral-950 p-6 text-white sm:flex sm:items-center sm:justify-between">
        <p className="text-lg font-bold">Ready to order?</p>
        <Link href="/shop" className="mt-4 inline-flex h-12 items-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest sm:mt-0">Shop now →</Link>
      </div>
    </div>
  );
}
