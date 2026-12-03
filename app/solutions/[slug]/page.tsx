import type { Metadata } from "next";
import Link from "next/link";
import { serviceBySlug } from "@/lib/printshop/services";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/store/ProductCard";
import { productBySlug } from "@/lib/printshop/catalog";
import { groupImage } from "@/lib/printshop/images";
import { solutionBySlug, solutions } from "@/lib/printshop/solutions";
import { towns } from "@/lib/printshop/towns";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { whatsappDisplay, whatsappHref } from "@/lib/whatsapp";

export const dynamicParams = false;

export function generateStaticParams() {
  return solutions.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const solution = solutionBySlug(slug);
  if (!solution) return { title: "Solutions" };
  return {
    title: solution.seoTitle,
    description: solution.description,
    alternates: { canonical: `/solutions/${solution.slug}` },
    openGraph: { title: `${solution.seoTitle} | ProPrint`, description: solution.description, url: `/solutions/${solution.slug}`, images: [{ url: groupImage["events"], alt: solution.h1 }] },
  };
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const solution = solutionBySlug(slug);
  if (!solution) notFound();
  const items = solution.products.flatMap((productSlug) => {
    const product = productBySlug(productSlug);
    return product ? [product] : [];
  });
  const others = solutions.filter((item) => item.slug !== solution.slug);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Solutions", path: "/solutions" },
            { name: solution.nav, path: `/solutions/${solution.slug}` },
          ]),
          faqJsonLd(solution.faqs),
        ]}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/solutions">Solutions</Link> / {solution.nav}</nav>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium tracking-tight sm:text-5xl">{solution.h1}</h1>
      <div className="mt-4 max-w-2xl space-y-3 leading-7 text-neutral-600">
        {solution.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <a href={whatsappHref(`Hello ProPrint, I need a quote for ${solution.nav.toLowerCase()}.`)} className="mt-6 inline-flex h-12 items-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white" target="_blank" rel="noopener noreferrer">
        Get a quote on WhatsApp
      </a>

      <section className="mt-12 max-w-3xl" aria-labelledby="solution-includes">
        <h2 id="solution-includes" className="font-display text-2xl font-medium">What we supply</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {solution.includes.map((item) => (
            <li key={item} className="flex gap-3 rounded-2xl bg-[#fff5f6] px-4 py-3 text-sm font-semibold text-neutral-800">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#ff0030]" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="solution-products">
        <div className="mb-5 flex items-end justify-between">
          <h2 id="solution-products" className="text-lg font-black tracking-tight sm:text-2xl">Products with prices</h2>
          <Link href="/shop" className="-my-3 py-3 text-xs font-bold text-[#ff0030]">All products</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {items.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      </section>

      <section className="mt-14 max-w-3xl" aria-labelledby="solution-faqs">
        <h2 id="solution-faqs" className="font-display text-2xl font-medium">Common questions</h2>
        <dl className="mt-4 divide-y divide-neutral-100">
          {solution.faqs.map((item) => (
            <div key={item.q} className="py-4">
              <dt className="font-semibold text-neutral-950">{item.q}</dt>
              <dd className="mt-1 leading-7 text-neutral-600">{item.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 leading-7 text-neutral-600">
          Questions about your order? <a href={whatsappHref(`Hello ProPrint, a question about ${solution.nav.toLowerCase()}.`)} className="font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2" target="_blank" rel="noopener noreferrer">WhatsApp {whatsappDisplay()}</a>.
        </p>
      </section>

      {solution.services?.length ? (
        <section className="mt-12" aria-labelledby="solution-services">
          <h2 id="solution-services" className="font-display text-2xl font-medium">Office services that go with it</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {solution.services.map((slug) => serviceBySlug(slug)).map((service) => (
              <li key={service.slug}>
                <Link href={service.href} className="group flex h-full flex-col rounded-2xl border border-neutral-200 p-5 hover:border-[#ff0030]">
                  <span className="font-black group-hover:text-[#ff0030]">{service.title}</span>
                  <span className="mt-1 text-sm leading-6 text-neutral-600">{service.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-12" aria-labelledby="solution-more">
        <h2 id="solution-more" className="text-sm font-black uppercase tracking-widest text-neutral-500">More solutions</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {others.map((item) => (
            <li key={item.slug}>
              <Link href={`/solutions/${item.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">{item.nav}</Link>
            </li>
          ))}
        </ul>
        <h2 className="mt-8 text-sm font-black uppercase tracking-widest text-neutral-500">Delivered to</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {towns.map((town) => (
            <li key={town.slug}>
              <Link href={`/printing/${town.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">{town.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
