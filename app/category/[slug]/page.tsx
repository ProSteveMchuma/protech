import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/store/ProductCard";
import { groupBySlug, productBySlug, productsInGroup, shopGroups, type ShopGroupSlug } from "@/lib/printshop/catalog";
import { categoryFaqs, categorySeo, specBlocks } from "@/lib/printshop/content";
import { groupImage } from "@/lib/printshop/images";
import { formatKes, shelfOffer } from "@/lib/printshop/pricing";
import { solutions } from "@/lib/printshop/solutions";
import { breadcrumbJsonLd, categoryItemListJsonLd, faqJsonLd } from "@/lib/seo";

function cheapestLabel(slug: ShopGroupSlug) {
  const offers = productsInGroup(slug).flatMap((product) => {
    const offer = shelfOffer(product);
    return offer ? [offer] : [];
  });
  if (!offers.length) return null;
  const best = offers.reduce((a, b) => (b.totalKes < a.totalKes ? b : a));
  return `from ${formatKes(best.totalKes)}${best.quantity > 1 ? ` for ${best.quantity.toLocaleString("en-KE")} pcs` : ""}`;
}

export function generateStaticParams() {
  return shopGroups.map((group) => ({ slug: group.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const group = groupBySlug(slug);
  if (!group) return { title: "Category" };
  const count = productsInGroup(group.slug).length;
  const cheapest = cheapestLabel(group.slug);
  const full = `${group.summary} ${count} products${cheapest ? `, ${cheapest}` : ""}. Order online, pay by M-Pesa, delivered across Kenya in about 3 days.`;
  // Google cuts snippets at about 160 characters, so long summaries drop the delivery tail rather than get truncated mid-word.
  const description = full.length <= 160 ? full : `${group.summary} ${cheapest ? `${cheapest[0].toUpperCase()}${cheapest.slice(1)}` : `${count} products`}, delivered across Kenya.`;
  return {
    title: categorySeo[group.slug].title,
    description,
    alternates: { canonical: `/category/${group.slug}` },
    openGraph: { title: `${group.heading} | ProPrint`, description, url: `/category/${group.slug}`, images: [{ url: groupImage[group.slug], alt: group.label }] },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const group = groupBySlug(slug);
  if (!group) notFound();
  const items = productsInGroup(group.slug);
  const spec = specBlocks.find((block) => block.group === group.slug);
  const popular = (spec?.links ?? []).flatMap((link) => {
    const product = productBySlug(link);
    return product ? [product] : [];
  });
  const otherGroups = shopGroups.filter((item) => item.slug !== group.slug);
  const faqs = categoryFaqs(group.slug, group.label, cheapestLabel(group.slug));
  const relatedSolutions = solutions.filter((solution) => solution.products.some((productSlug) => items.some((item) => item.slug === productSlug))).slice(0, 4);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Catalogue", path: "/shop" },
            { name: group.label, path: `/category/${group.slug}` },
          ]),
          categoryItemListJsonLd(group.slug, items),
          faqJsonLd(faqs),
        ]}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/shop">Catalogue</Link> / {group.label}</nav>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">{group.heading}</h1>
      <p className="mt-4 max-w-xl text-neutral-600">{group.summary} Every product shows its price before you pay.</p>
      <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((product) => <ProductCard key={product.slug} product={product} />)}
      </div>

      {spec && (
        <section className="mt-16 max-w-3xl" aria-labelledby="category-details">
          <h2 id="category-details" className="font-display text-2xl font-medium">{spec.title}</h2>
          <p className="mt-3 leading-7 text-neutral-600">{spec.body}</p>
          {popular.length > 0 && (
            <p className="mt-3 leading-7 text-neutral-600">
              Most ordered:{" "}
              {popular.map((product, index) => (
                <span key={product.slug}>
                  {index > 0 && (index === popular.length - 1 ? " and " : ", ")}
                  <Link href={`/product/${product.slug}`} className="font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2 hover:text-[#ff0030]">{product.title}</Link>
                </span>
              ))}
              .
            </p>
          )}
          <p className="mt-3 leading-7 text-neutral-600">
            Printed in Nairobi and delivered to all 47 counties, or collected free at our Karen office. See <Link href="/print-on-demand" className="font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2">how ordering works</Link>.
          </p>
        </section>
      )}

      <section className="mt-12 max-w-3xl" aria-labelledby="category-faqs">
        <h2 id="category-faqs" className="font-display text-2xl font-medium">Common questions</h2>
        <dl className="mt-4 divide-y divide-neutral-100">
          {faqs.map((item) => (
            <div key={item.q} className="py-4">
              <dt className="font-semibold text-neutral-950">{item.q}</dt>
              <dd className="mt-1 leading-7 text-neutral-600">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {relatedSolutions.length > 0 && (
        <section className="mt-10" aria-labelledby="category-solutions">
          <h2 id="category-solutions" className="text-sm font-black uppercase tracking-widest text-neutral-500">Popular with</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {relatedSolutions.map((solution) => (
              <li key={solution.slug}>
                <Link href={`/solutions/${solution.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">{solution.nav}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12" aria-labelledby="other-categories">
        <h2 id="other-categories" className="text-sm font-black uppercase tracking-widest text-neutral-500">Other categories</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {otherGroups.map((item) => (
            <li key={item.slug}>
              <Link href={`/category/${item.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">{item.label}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
