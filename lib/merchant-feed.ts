import { business } from "./config.ts";
import { groupBySlug, products } from "./printshop/catalog.ts";
import { absoluteImage, MEDIA_ORIGIN, productImage } from "./printshop/images.ts";
import { shelfOffer } from "./printshop/pricing.ts";

// Google Merchant Center product feed (RSS 2.0 with the g: namespace). Listing the catalogue
// here puts every priced product in Google Shopping's free listings with photo and price.
// Products quoted per specification have no fixed price, so they are left out.

const SITE_URL = MEDIA_ORIGIN;

const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function merchantItems() {
  return products.flatMap((product) => {
    const offer = shelfOffer(product);
    if (!offer) return [];
    const group = groupBySlug(product.group);
    const pack = offer.quantity > 1 ? offer.quantity : null;
    return [{
      id: product.slug,
      title: (pack ? `${product.title}, ${pack.toLocaleString("en-KE")} pcs` : product.title).slice(0, 150),
      description: `${product.title}. ${group?.summary ?? ""} ${pack ? `Priced for ${pack.toLocaleString("en-KE")} pieces.` : "Priced per piece with your logo."} Made in Nairobi, paid by M-Pesa and delivered across Kenya.`.replace(/\s+/g, " ").slice(0, 5000),
      link: `${SITE_URL}/product/${product.slug}`,
      image: absoluteImage(productImage(product)),
      price: `${offer.totalKes.toFixed(2)} KES`,
      productType: group ? `${group.label} > ${product.category}` : product.category,
      multipack: pack,
    }];
  });
}

export function merchantFeedXml() {
  const items = merchantItems().map((item) => [
    "    <item>",
    `      <g:id>${xml(item.id)}</g:id>`,
    `      <g:title>${xml(item.title)}</g:title>`,
    `      <g:description>${xml(item.description)}</g:description>`,
    `      <g:link>${xml(item.link)}</g:link>`,
    `      <g:image_link>${xml(item.image)}</g:image_link>`,
    "      <g:availability>in_stock</g:availability>",
    "      <g:condition>new</g:condition>",
    `      <g:price>${item.price}</g:price>`,
    "      <g:brand>ProPrint</g:brand>",
    "      <g:identifier_exists>no</g:identifier_exists>",
    `      <g:product_type>${xml(item.productType)}</g:product_type>`,
    ...(item.multipack ? [`      <g:multipack>${item.multipack}</g:multipack>`] : []),
    "    </item>",
  ].join("\n"));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    `    <title>${xml(`ProPrint by ${business.name}`)}</title>`,
    `    <link>${SITE_URL}</link>`,
    "    <description>Printing, branded merchandise and corporate gifts, priced with your logo.</description>",
    ...items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
