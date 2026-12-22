import type { MetadataRoute } from "next";
import { products, shopGroups } from "@/lib/printshop/catalog";
import { absoluteImage, productImage } from "@/lib/printshop/images";
import { allGiftShelves } from "@/lib/printshop/gift-shelves";
import { solutions } from "@/lib/printshop/solutions";
import { towns } from "@/lib/printshop/towns";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.proinnovationtech.co.ke";
  const staticRoutes = ["", "/shop", "/prices", "/packages", "/solutions", "/diaries", "/corporate-gifts", "/merchandise", "/business-services", "/web-design", "/bulk-printing", "/scanning", "/tenders", "/find", "/printing", "/print-on-demand", "/about", "/contact", "/terms", "/returns", "/legal/privacy"];
  const lastModified = new Date();
  return [
    ...staticRoutes.map((path, index) => ({
      url: `${base}${path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: index === 0 ? 1 : 0.7,
    })),
    ...shopGroups.map((group) => ({ url: `${base}/category/${group.slug}`, lastModified, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...allGiftShelves().map((shelf) => ({ url: `${base}/corporate-gifts/${shelf.slug}`, lastModified, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...solutions.map((solution) => ({ url: `${base}/solutions/${solution.slug}`, lastModified, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...towns.map((town) => ({ url: `${base}/printing/${town.slug}`, lastModified, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...products.map((product) => ({ url: `${base}/product/${product.slug}`, lastModified, images: [absoluteImage(productImage(product))], changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
