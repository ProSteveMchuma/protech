import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { ShopFilters } from "@/components/store/ShopFilters";
import { filterProducts, products, type CatalogProduct } from "@/lib/printshop/catalog";
import { formatKes, shelfKes } from "@/lib/printshop/pricing";
import { interpretSearch, matchCategories, matchPages, searchProducts } from "@/lib/printshop/search";
import { whatsappHref } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Printing Products, Corporate Gifts and Prices in Nairobi",
  description: "Business cards, flyers, banners, apparel, mugs, stickers, signage and corporate gifts. Search or filter by category and price, then order online for Nairobi and all 47 counties.",
  alternates: { canonical: "/shop" },
};

const popular = ["business-cards-printing", "roll-up-banner-printing", "branded-t-shirt", "branded-2027-diary"];

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ q?: string; group?: string; band?: string }> }) {
  const query = await searchParams;
  const q = query.q?.trim() ?? "";
  const search = q ? searchProducts(q, products, shelfKes) : null;
  if (q && search) {
    // "500 A5 flyers" names one product and a quantity; take the customer straight to it.
    const hit = interpretSearch(q);
    const only = search.hits.length === 1 ? search.hits[0].product.slug : null;
    if ((hit?.quantity && hit.slug) || only) {
      const params = new URLSearchParams();
      if (hit?.quantity) params.set("qty", String(hit.quantity));
      if (hit?.hint) params.set("hint", hit.hint);
      redirect(`/product/${hit?.quantity ? hit.slug : only}${params.size ? `?${params}` : ""}`);
    }
  }
  const filtered = filterProducts({ group: query.group, band: query.band });
  const allowed = new Set(filtered.map((product) => product.slug));
  const list: CatalogProduct[] = search ? search.hits.map((hit) => hit.product).filter((product) => allowed.has(product.slug)) : filtered;
  const band = query.band ?? "all";
  const group = query.group ?? "all";
  const categories = q ? matchCategories(q) : [];
  const pages = q ? matchPages(q) : [];
  const budget = search?.price;
  const fallback = popular.flatMap((slug) => products.filter((product) => product.slug === slug));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:px-12">
      <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">{q ? `Results for “${q}”` : "All Products"}</h1>
      <p className="mt-4 max-w-xl text-neutral-600">
        {q ? `${list.length} matching product${list.length === 1 ? "" : "s"}` : `${products.length} made-to-order products and gifts`}. The price is on each product, before you pay.
      </p>
      {search?.corrected && <p className="mt-3 text-sm text-neutral-600">Showing results for <b className="text-neutral-950">{search.corrected}</b>.</p>}
      {budget && (budget.maxKes || budget.minKes) ? (
        <p className="mt-3 text-sm text-neutral-600">
          Budget: {budget.minKes ? `from ${formatKes(budget.minKes)}` : ""}{budget.minKes && budget.maxKes ? " " : ""}{budget.maxKes ? `up to ${formatKes(budget.maxKes)}` : ""} per piece.
        </p>
      ) : null}
      {(categories.length > 0 || pages.length > 0) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((item) => <Link key={item.slug} href={`/category/${item.slug}`} className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-bold text-neutral-700 hover:border-[#ff0030] hover:text-[#ff0030]">{item.label}</Link>)}
          {pages.map((item) => <Link key={item.href} href={item.href} className="rounded-full bg-[#fff5f6] px-3 py-1.5 text-xs font-bold text-[#ff0030]">{item.label}</Link>)}
        </div>
      )}
      <ShopFilters group={group} band={band} q={query.q} />
      {list.length === 0 ? (
        <div className="mt-12">
          <p className="text-neutral-600">
            Nothing matches that yet. <Link href="/shop" className="text-neutral-950 underline">See every product</Link> or{" "}
            <a href={whatsappHref(`Hello ProPrint, do you print or supply: ${q}?`)} target="_blank" rel="noopener noreferrer" className="font-bold text-[#ff0030] underline">ask us on WhatsApp</a>. We make most things to order.
          </p>
          <Link href="/find" className="mt-4 inline-flex h-11 items-center rounded-xl bg-[#ff0030] px-4 text-xs font-black uppercase tracking-widest text-white">Not sure what you need? Find your kit →</Link>
          <h2 className="mt-10 text-lg font-black tracking-tight">Popular right now</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {fallback.map((product) => <ProductCard key={product.slug} product={product} />)}
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {list.map((product) => <ProductCard key={product.slug} product={product} />)}
        </div>
      )}
    </div>
  );
}
