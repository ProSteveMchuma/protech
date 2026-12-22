import { groupBySlug, productBySlug, type CatalogProduct, type ShopGroupSlug } from "./catalog";
import { allowsRush, formatKes, FREE_DELIVERY_FROM_KES, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES, priceModel } from "./pricing";

export const deliveryTowns = [
  "Nairobi",
  "Mombasa",
  "Nakuru",
  "Nanyuki",
  "Diani",
  "Malindi",
  "Watamu",
  "Eldoret",
  "Kisumu",
  "Nyeri",
  "Narok",
  "Lamu",
  "Machakos",
  "Thika",
  "Kiambu",
  "Meru",
];

export const counties = [
  "Nairobi",
  "Mombasa",
  "Kwale",
  "Kilifi",
  "Tana River",
  "Lamu",
  "Taita-Taveta",
  "Garissa",
  "Wajir",
  "Mandera",
  "Marsabit",
  "Isiolo",
  "Meru",
  "Tharaka-Nithi",
  "Embu",
  "Kitui",
  "Machakos",
  "Makueni",
  "Nyandarua",
  "Nyeri",
  "Kirinyaga",
  "Murang'a",
  "Kiambu",
  "Turkana",
  "West Pokot",
  "Samburu",
  "Trans Nzoia",
  "Uasin Gishu",
  "Elgeyo-Marakwet",
  "Nandi",
  "Baringo",
  "Laikipia",
  "Nakuru",
  "Narok",
  "Kajiado",
  "Kericho",
  "Bomet",
  "Kakamega",
  "Vihiga",
  "Bungoma",
  "Busia",
  "Siaya",
  "Kisumu",
  "Homa Bay",
  "Migori",
  "Kisii",
  "Nyamira",
] as const;

export const faqs = [
  {
    q: "What can I print?",
    a: "Business cards, flyers, brochures, banners, posters, t-shirts, hoodies, tote bags, mugs, stickers, receipt books, letterheads, packaging and large-format displays. Orders are made after you place them, so you do not have to hold stock.",
  },
  {
    q: "How fast is turnaround?",
    a: "Standard production is 3 business days. Express is 2 business days. Rush is 24 hours on selected digital paper jobs in Nairobi. Banners, vinyl, fabric and merchandise do not offer rush.",
  },
  {
    q: "Do you deliver outside Nairobi?",
    a: "Yes. We deliver to all 47 counties, including Mombasa, Kisumu, Nakuru, Eldoret, Diani and Watamu. Delivery is KES 400 inside Nairobi and KES 850 outside Nairobi. Orders above KES 10,000 ship free.",
  },
  {
    q: "How do I pay?",
    a: "Pay by M-Pesa Paybill, then send the transaction code with your order. Card and bank transfer can be arranged on the quote if your finance team needs an invoice.",
  },
  {
    q: "Can you help with the design?",
    a: "Send print-ready PDF, AI or PNG artwork at 300 DPI with bleed. If you only have a logo or a rough idea, ask for design support when you request a quote. Graphic design starts from the design-service price in the shop.",
  },
  {
    q: "What file should I send?",
    a: "PDF, AI or PSD at 300 DPI is the safest. High-resolution JPG and PNG are fine for smaller digital prints, photos and apparel. We check resolution, bleed and colour before the job goes to press.",
  },
  {
    q: "Do you print one piece, or only bulk?",
    a: "Print on demand means we print the quantity you order, including a single t-shirt, mug or banner. Unit prices fall as the quantity rises. There is no warehouse minimum.",
  },
  {
    q: "Can organisations and campaigns order in bulk?",
    a: "Yes. NGOs, companies and campaign teams can request a bundled quote, ETR-style invoicing and tiered pricing. Tell us the products, quantities and deadline on the contact form.",
  },
];

export const specBlocks: { group: ShopGroupSlug; title: string; body: string; links: string[] }[] = [
  {
    group: "business-cards",
    title: "Business cards and small cards",
    body: "Executive cards on 350gsm art card, with matte or gloss lamination, rounded corners and Spot UV when you want the logo to sit above the surface. The same desk also prints postcards, bookmarks and gift vouchers.",
    links: ["business-cards-printing", "spot-uv-business-cards", "postcards-printing"],
  },
  {
    group: "banners",
    title: "Roll-up banners and event displays",
    body: "Aluminium roll-up stands, portable X-banners, tear-drop flags and fabric media walls. Outdoor jobs use fade-resistant, anti-curl vinyl. Indoor backdrops can be seamless fabric.",
    links: ["roll-up-banner-printing", "x-banner-printing", "media-wall-banner"],
  },
  {
    group: "apparel",
    title: "Branded apparel and uniforms",
    body: "Direct-to-film and screen printing on combed-cotton t-shirts, fleece hoodies, hospitality aprons and club jerseys. Send vector logos when you can. We match brand colours as closely as the fabric allows.",
    links: ["branded-t-shirt", "branded-hoodies", "branded-aprons"],
  },
  {
    group: "flyers-posters",
    title: "Flyers, brochures and posters",
    body: "A6, A5, A4 and DL flyers on 130–170gsm gloss or silk, plus bi-fold and tri-fold brochures and indoor or outdoor posters. Short runs stay digital. Larger runs are priced on the quantity you select.",
    links: ["flyers-printing", "brochure-printing", "posters-printing"],
  },
  {
    group: "stickers-signage",
    title: "Stickers, labels and vehicle decals",
    body: "Gloss and matte vinyl, adhesive labels, floor graphics, reflective stickers and car decals, plus rigid boards and door plates for entrances.",
    links: ["adhesive-label-stickers-printing", "vinyl-sticker-printing", "car-stickers-printing-in-kenya"],
  },
  {
    group: "mugs-promo",
    title: "Mugs, drinkware and gifts",
    body: "White and coloured ceramic mugs, enamel mugs, double-wall travel mugs and aluminium bottles for conferences and year-end gifts. Pens, caps, notebooks and keyholders sit in the same promo range.",
    links: ["pp-mg-06-classic-white-mug", "pp-dw-02-thermal-mug-650-ml-with-straw", "pp-dw-16-metal-water-bottle-002-800-ml"],
  },
  {
    group: "stationery",
    title: "Books, booklets and corporate stationery",
    body: "Letterheads, envelopes, carbonless receipt books, spiral binding, saddle-stitched programmes, menus and branded journals. Book printing is quoted from your page count.",
    links: ["letterheads-printing", "receipt-books-printing", "funeral-programs-printing"],
  },
  {
    group: "packaging-photo",
    title: "Packaging, photos and design",
    body: "Kraft bags, jute bags, cartons, mounted photos, frames and canvas. Document and photo prints are quoted from the file. Design help is a separate line if you need artwork built.",
    links: ["branded-kraft-bags", "photo-printing-services", "graphic-design-service"],
  },
  {
    group: "events",
    title: "Events, weddings and campaigns",
    body: "Name badges, wristbands, tent cards, flags, selfie frames, calendars and programme covers. Campaign bundles can mix apparel, flyers and banners in one order.",
    links: ["nametags", "branded-wristbands", "pp-id-13-round-button-badge-bh008"],
  },
];

export const bundles: { slug: string; title: string; summary: string; slugs: string[] }[] = [
  {
    slug: "marketing-essentials",
    title: "Marketing Essentials",
    summary: "Promote the business with the pieces people actually hand out and put on a wall.",
    slugs: ["flyers-printing", "brochure-printing", "roll-up-banner-printing", "posters-printing"],
  },
  {
    slug: "corporate-stationery",
    title: "Corporate Stationery",
    summary: "A complete identity set for the front desk and the field team.",
    slugs: ["business-cards-printing", "letterheads-printing", "envelopes-printing", "receipt-books-printing", "presentation-folders-printing"],
  },
  {
    slug: "startup-kit",
    title: "Startup Kit",
    summary: "The first professional stationery run for a new company.",
    slugs: ["business-cards-printing", "letterheads-printing", "envelopes-printing"],
  },
  {
    slug: "branding-bundle",
    title: "Branding Bundle",
    summary: "Cards, shirts, a roll-up and mugs in one brand order.",
    slugs: ["business-cards-printing", "branded-t-shirt", "roll-up-banner-printing", "pp-mg-06-classic-white-mug"],
  },
  {
    slug: "event-package",
    title: "Event Package",
    summary: "What a conference or exhibition stand usually needs on the day.",
    slugs: ["roll-up-banner-printing", "flyers-printing", "nametags", "brochure-printing"],
  },
];

export function bundleItems(slugs: string[]) {
  return slugs.map((slug) => productBySlug(slug)).filter((item): item is CatalogProduct => Boolean(item));
}

const groupCopy: Record<ShopGroupSlug, string> = {
  "business-cards": "Thick art card, clean type and a finish that survives a pocket.",
  "flyers-posters": "Short runs with solid colour, sized for handouts or a wall.",
  banners: "Hardware and print together, so the stand arrives ready to pull up.",
  events: "Made for a date on the calendar, then delivered before that date.",
  apparel: "Printed after you order, in the sizes and quantity you actually need.",
  "mugs-promo": "Useful gifts with your mark on them, from one piece upward.",
  "stickers-signage": "Cut for products, vehicles, floors or a front door.",
  stationery: "The paperwork a Kenyan office still hands across a desk.",
  "packaging-photo": "Bags, prints and files finished for customers to hold.",
  "corporate-gifts": "Every price includes your logo in one position, from one piece upward.",
  merchandise: "Ready-made designs from Nairobi brands, or your own design on the same heavy fabric.",
};

export function describe(product: CatalogProduct) {
  const group = groupBySlug(product.group);
  const model = priceModel(product);
  const priceLine =
    model === "quote"
      ? "Send the specification for a fixed quote."
      : `The product page prices the published run for the size, finish and quantity you choose.`;
  const turnaroundLine = allowsRush(product.slug, {})
    ? "Same-day Nairobi printing is possible when the file is accepted before 10:00."
    : "Standard production is about 3 business days.";
  return `${product.title} for businesses, events and personal orders in Kenya. ${groupCopy[product.group]} ${priceLine} ${group?.summary ?? ""} Artwork can be ready-made or started from a logo. ${turnaroundLine} Standard delivery is 2–3 business days after production, across all 47 counties.`;
}

// Search titles lead with what buyers type ("t-shirt printing", "roll-up banners") and add Kenya,
// since the H1 already says Nairobi.
export const categorySeo: Record<ShopGroupSlug, { title: string; noun: string; keywords: string }> = {
  "business-cards": { noun: "business card printing", title: "Business Card Printing in Nairobi and Kenya", keywords: "business cards, Spot UV cards, postcards and gift vouchers" },
  "flyers-posters": { noun: "flyer and poster printing", title: "Flyer, Brochure and Poster Printing in Kenya", keywords: "A5 and A4 flyers, tri-fold brochures and A2 posters" },
  banners: { noun: "banner printing", title: "Roll-Up Banners and Banner Printing in Kenya", keywords: "roll-up banners, X-banners, pop-ups, backdrops and media walls" },
  events: { noun: "event branding", title: "Event and Conference Branding in Kenya", keywords: "name tags, wristbands, flags, tent cards and calendars" },
  apparel: { noun: "T-shirt printing", title: "T-Shirt Printing and Branded Apparel in Kenya", keywords: "branded T-shirts, polos, hoodies, caps, aprons and jerseys" },
  "mugs-promo": { noun: "branded mug and gift printing", title: "Branded Mugs, Corporate Gifts and Promo Items in Kenya", keywords: "branded mugs, flasks, water bottles, pens, notebooks and umbrellas" },
  "stickers-signage": { noun: "sticker and signage printing", title: "Sticker Printing, Car Branding and Signage in Kenya", keywords: "vinyl stickers, labels, car stickers, door plates and 3D signs" },
  stationery: { noun: "stationery printing", title: "Letterheads, Receipt Books and Booklet Printing in Kenya", keywords: "letterheads, receipt books, certificates, booklets and diaries" },
  "corporate-gifts": { noun: "branded corporate gifts", title: "Branded Corporate Gifts and Executive Gift Sets in Kenya", keywords: "executive gift sets, thermal flasks, power banks, pens, jute bags and keyholders" },
  merchandise: { noun: "merchandise", title: "Kamba Nation Merch, Hoodies and T-Shirts in Kenya", keywords: "Kamba Nation T-shirts, hoodies, sweatshirts, tracksuits and personalised hoodies" },
  "packaging-photo": { noun: "branded packaging", title: "Branded Packaging, Photo Printing and Design in Kenya", keywords: "kraft bags, jute bags, boxes, photo prints, canvas and design" },
};

export function categoryFaqs(group: ShopGroupSlug, label: string, cheapest: string | null) {
  const seo = categorySeo[group];
  return [
    {
      q: `How much does ${seo.noun} cost in Kenya?`,
      a: `${cheapest ? `Prices start ${cheapest}. ` : ""}Every product in this category shows its price before you pay, and the total updates as you choose size, finish and quantity.`,
    },
    {
      q: `What can I order in ${label}?`,
      a: `This category covers ${seo.keywords}. If you need something not listed, send the specification on WhatsApp for a quote.`,
    },
    {
      q: "How long does it take and do you deliver?",
      a: `Standard production is about 3 business days after proof approval. We deliver to all 47 counties: ${formatKes(NAIROBI_DELIVERY_KES)} in Nairobi, ${formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} elsewhere, free on orders over ${formatKes(FREE_DELIVERY_FROM_KES)}, or collect free in Karen.`,
    },
  ];
}
