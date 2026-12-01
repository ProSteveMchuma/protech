import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/store/ProductCard";
import { business, pickup } from "@/lib/config";
import { productBySlug, shopGroups } from "@/lib/printshop/catalog";
import { groupImage } from "@/lib/printshop/images";
import { townBySlug, townDeliveryLine, townFaqs, towns } from "@/lib/printshop/towns";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { whatsappDisplay, whatsappHref } from "@/lib/whatsapp";

export const dynamicParams = false;

export function generateStaticParams() {
  return towns.map((town) => ({ town: town.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ town: string }> }): Promise<Metadata> {
  const { town: slug } = await params;
  const town = townBySlug(slug);
  if (!town) return { title: "Printing" };
  const title = `Printing and Branding in ${town.name}, Kenya`;
  const description = `Business cards, banners, branded T-shirts and AGM kits delivered to ${town.name}. Order online, pay by M-Pesa. Delivery ${townDeliveryLine(town)}.`;
  return {
    title,
    description,
    alternates: { canonical: `/printing/${town.slug}` },
    openGraph: { title: `${title} | ProPrint`, description, url: `/printing/${town.slug}`, images: [{ url: groupImage["banners"], alt: `Printing delivered to ${town.name}` }] },
  };
}

export default async function TownPage({ params }: { params: Promise<{ town: string }> }) {
  const { town: slug } = await params;
  const town = townBySlug(slug);
  if (!town) notFound();
  const items = town.featured.flatMap((productSlug) => {
    const product = productBySlug(productSlug);
    return product ? [product] : [];
  });
  const faqs = townFaqs(town);
  const otherTowns = towns.filter((item) => item.slug !== town.slug);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Printing across Kenya", path: "/printing" },
            { name: town.name, path: `/printing/${town.slug}` },
          ]),
          faqJsonLd(faqs),
        ]}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/printing">Printing across Kenya</Link> / {town.name}</nav>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">Printing and branding in {town.name}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
        Order business cards, banners, branded T-shirts, AGM kits and stationery online and get them delivered to {town.name}, {town.county} County. {town.local} Every product shows its price before you pay, and you approve a proof before we print.
      </p>

      <dl className="mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#fff5f6] p-4">
          <dt className="text-xs font-black uppercase tracking-widest text-[#ff0030]">Delivery to {town.name}</dt>
          <dd className="mt-1 text-sm font-semibold text-neutral-950">{townDeliveryLine(town)}</dd>
        </div>
        <div className="rounded-2xl bg-[#fff5f6] p-4">
          <dt className="text-xs font-black uppercase tracking-widest text-[#ff0030]">Production</dt>
          <dd className="mt-1 text-sm font-semibold text-neutral-950">About 3 business days</dd>
        </div>
        <div className="rounded-2xl bg-[#fff5f6] p-4">
          <dt className="text-xs font-black uppercase tracking-widest text-[#ff0030]">Payment</dt>
          <dd className="mt-1 text-sm font-semibold text-neutral-950">M-Pesa Paybill <span className="font-mono tabular-nums">{business.paybill}</span></dd>
        </div>
      </dl>

      <section className="mt-12" aria-labelledby="town-products">
        <div className="mb-5 flex items-end justify-between">
          <h2 id="town-products" className="text-lg font-black tracking-tight sm:text-2xl">Popular in {town.name}</h2>
          <Link href="/shop" className="-my-3 py-3 text-xs font-bold text-[#ff0030]">All products</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {items.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      </section>

      <section className="mt-14 max-w-3xl" aria-labelledby="town-faqs">
        <h2 id="town-faqs" className="font-display text-2xl font-medium">Questions from {town.name}</h2>
        <dl className="mt-4 divide-y divide-neutral-100">
          {faqs.map((item) => (
            <div key={item.q} className="py-4">
              <dt className="font-semibold text-neutral-950">{item.q}</dt>
              <dd className="mt-1 leading-7 text-neutral-600">{item.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 leading-7 text-neutral-600">
          Not sure what you need? <a href={whatsappHref(`Hello ProPrint, I am in ${town.name} and need a quote.`)} className="font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2" target="_blank" rel="noopener noreferrer">WhatsApp {whatsappDisplay()}</a> with the products, quantity and deadline. Our office is at {pickup.address}, Nairobi.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="town-categories">
        <h2 id="town-categories" className="text-sm font-black uppercase tracking-widest text-neutral-500">Shop by category</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {shopGroups.map((group) => (
            <li key={group.slug}>
              <Link href={`/category/${group.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">{group.label}</Link>
            </li>
          ))}
        </ul>
        <h2 className="mt-8 text-sm font-black uppercase tracking-widest text-neutral-500">We also deliver to</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {otherTowns.map((item) => (
            <li key={item.slug}>
              <Link href={`/printing/${item.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">{item.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
