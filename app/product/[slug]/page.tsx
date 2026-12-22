import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { groupBySlug, productBySlug, products, productsInGroup } from "@/lib/printshop/catalog";
import { describe } from "@/lib/printshop/content";
import { productImage } from "@/lib/printshop/images";
import { merchBySlug } from "@/lib/printshop/merch";
import { ProductGallery } from "@/components/store/ProductGallery";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, productFaqs, productJsonLd, productSeoDescription, productSeoTitle } from "@/lib/seo";
import { FREE_DELIVERY_FROM_KES, formatKes, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES, shelfOffer, shelfPriceLabel } from "@/lib/printshop/pricing";
import { pickup } from "@/lib/config";
import { whatsappDisplay, whatsappHref } from "@/lib/whatsapp";
import { OrderPanel } from "@/components/store/OrderPanel";
import { PriceRequest } from "@/components/store/PriceRequest";
import { ShareButtons } from "@/components/store/ShareButtons";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = productBySlug(slug);
  if (!product) return { title: "Product" };
  const title = productSeoTitle(product);
  const description = productSeoDescription(product);
  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: `${title} | ProPrint`, description, url: `/product/${product.slug}` },
    twitter: { card: "summary_large_image", title: `${title} | ProPrint`, description },
  };
}

export default async function ProductPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ qty?: string; hint?: string }> }) {
  const { slug } = await params;
  const query = await searchParams;
  const quantity = Number(query.qty);
  const product = productBySlug(slug);
  if (!product) notFound();
  const group = groupBySlug(product.group);
  const related = productsInGroup(product.group).filter((item) => item.slug !== product.slug).slice(0, 4);
  const offer = shelfOffer(product);
  const shelfLabel = shelfPriceLabel(product);
  const priceLine = offer ? `${shelfLabel.price} ${shelfLabel.detail}` : "Quoted per specification";
  const merchItem = merchBySlug(product.slug);
  const details = merchItem ? `${merchItem.description} Sold by ProPrint for ${merchItem.brand}, in sizes S to XXL. ${describe(product)}` : describe(product);
  const faqs = productFaqs(product);
  const structuredData = [
    productJsonLd(product, details),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Catalogue", path: "/shop" },
      ...(group ? [{ name: group.label, path: `/category/${group.slug}` }] : []),
      { name: product.title, path: `/product/${product.slug}` },
    ]),
    faqJsonLd(faqs),
  ];
  // Gift set titles carry their contents in brackets; on a phone that makes a six-line heading.
  const bracket = product.title.match(/^(.*?)\s*\((.+)\)\s*$/);
  const titleMain = bracket ? bracket[1] : product.title;
  const shelf = shelfPriceLabel(product);
  const shareText = shelf.price === "Quoted" ? `${product.title} from ProPrint` : `${product.title} from ProPrint: ${shelf.price.toLowerCase()} ${shelf.detail}`;
  const titleDetail = bracket ? bracket[2] : null;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-28 sm:px-6 md:pb-10 lg:py-10">
      <JsonLd data={structuredData} />
      <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
        {merchItem ? <ProductGallery images={merchItem.images} alt={product.title} /> : (
          <Image src={productImage(product)} alt={product.title} width={1200} height={900} priority className={`aspect-[4/3] w-full bg-[#f6f4f1] lg:sticky lg:top-24 ${product.group === "corporate-gifts" ? "object-contain" : "object-cover"}`} />
        )}
        <div>
          <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
            <Link href="/shop">Catalogue</Link>
            {group && <> / <Link href={group.slug === "merchandise" ? "/merchandise" : `/category/${group.slug}`}>{group.label}</Link></>}
          </nav>
          <h1 className="mt-3 font-display text-[2rem] font-medium leading-tight tracking-tight sm:text-5xl">{titleMain}</h1>
          {titleDetail && <p className="mt-2 text-sm font-semibold text-neutral-600 sm:text-base">Includes {titleDetail}</p>}
          <p className="mt-3 font-mono text-lg tabular-nums text-neutral-950">{priceLine}</p>
          <p className="mt-2 text-sm text-neutral-600">Nairobi delivery {formatKes(NAIROBI_DELIVERY_KES)}. Other counties {formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)}. Free over {formatKes(FREE_DELIVERY_FROM_KES)}. Or collect free at {pickup.address}.</p>
          <div className="mt-6">
            <OrderPanel product={product} initialQuantity={Number.isFinite(quantity) && quantity > 0 ? quantity : undefined} hint={query.hint} />
          </div>
          <div className="mt-4">
            <PriceRequest kind="product" slug={product.slug} cta="Send me the price on WhatsApp" note="Not ready to order? Leave your number and we'll WhatsApp you the price for your quantity." />
          </div>
          <a href={whatsappHref(`Hello ProPrint, I want to order ${product.title}.`)} className="mt-2 inline-flex h-11 items-center text-sm text-neutral-600" target="_blank" rel="noopener noreferrer">
            Or chat with us on WhatsApp {whatsappDisplay()}
          </a>
          <div className="mt-4 border-t border-neutral-100 pt-4">
            <ShareButtons path={`/product/${product.slug}`} text={shareText} label="Share" />
          </div>
        </div>
      </div>
      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-2xl font-medium">Details</h2>
        <p className="mt-3 leading-7 text-neutral-600">{details}</p>
      </section>
      <section className="mt-10 max-w-3xl" aria-labelledby="product-faqs">
        <h2 id="product-faqs" className="font-display text-2xl font-medium">Common questions</h2>
        <dl className="mt-4 divide-y divide-neutral-100">
          {faqs.map((item) => (
            <div key={item.q} className="py-4">
              <dt className="font-semibold text-neutral-950">{item.q}</dt>
              <dd className="mt-1 leading-7 text-neutral-600">{item.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-sm text-neutral-600">Ordering from outside Nairobi? See <Link href="/printing" className="font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2">delivery by town</Link>.</p>
      </section>
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-3xl font-medium">More {group?.label ?? "products"}</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item.slug} product={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}
