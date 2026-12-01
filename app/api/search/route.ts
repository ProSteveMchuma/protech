import { NextResponse } from "next/server";
import { z } from "zod";
import { products } from "@/lib/printshop/catalog";
import { productImage } from "@/lib/printshop/images";
import { shelfKes, shelfPriceLabel } from "@/lib/printshop/pricing";
import { matchCategories, matchPages, searchProducts } from "@/lib/printshop/search";

const querySchema = z.string().trim().min(1).max(80);

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(new URL(request.url).searchParams.get("q") ?? "");
  if (!parsed.success) return NextResponse.json({ products: [], categories: [], pages: [], total: 0, corrected: null });
  const result = searchProducts(parsed.data, products, shelfKes);
  const items = result.hits.slice(0, 6).map(({ product }) => {
    const label = shelfPriceLabel(product);
    return { slug: product.slug, title: product.title, category: product.category, href: `/product/${product.slug}`, image: productImage(product), price: label.price, detail: label.detail };
  });
  return NextResponse.json(
    {
      products: items,
      total: result.hits.length,
      corrected: result.corrected,
      categories: matchCategories(parsed.data).slice(0, 3).map((group) => ({ href: `/category/${group.slug}`, label: group.label })),
      pages: matchPages(parsed.data).slice(0, 2),
    },
    // Catalogue only changes on deploy, so identical queries can be cached at the edge.
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
