// Business services: web design, bulk document printing and scanning.
// Prices are integer KES. Every tier was set at least 40% above its estimated cost (paper,
// toner, machine wear and staff time); tests/services.test.ts holds those cost estimates so the
// margin check never ships to the browser.

import { productBySlug } from "./catalog.ts";

export type PrintColour = "bw" | "colour";
export type PrintTier = { from: number; bw: number; colour: number };

/** Price per A4 side by the number of sides in the job. Bigger jobs get a lower rate per side. */
export const printTiers: PrintTier[] = [
  { from: 1, bw: 10, colour: 30 },
  { from: 100, bw: 6, colour: 25 },
  { from: 1000, bw: 4, colour: 20 },
  { from: 5000, bw: 3.5, colour: 15 },
];

export const finishing = {
  none: { label: "Loose sheets", perCopyKes: 0 },
  staple: { label: "Stapled", perCopyKes: 10 },
  spiral: { label: "Spiral bound (A4, card cover)", perCopyKes: 280 },
  hardcover: { label: "Spiral bound (A4, hard cover)", perCopyKes: 450 },
} as const;
export type Finishing = keyof typeof finishing;

export type BulkPrintInput = { pages: number; copies: number; colour: PrintColour; duplex: boolean; finish: Finishing };

export function printTierFor(sides: number) {
  return [...printTiers].reverse().find((tier) => sides >= tier.from) ?? printTiers[0];
}

/** Next tier up and how many more sides reach it, so the page can nudge a customer to it. */
export function nextPrintTier(sides: number) {
  const next = printTiers.find((tier) => tier.from > sides);
  return next ? { tier: next, sidesToGo: next.from - sides } : null;
}

export function quoteBulkPrint(input: BulkPrintInput) {
  const pages = Math.max(1, Math.floor(input.pages));
  const copies = Math.max(1, Math.floor(input.copies));
  const sides = pages * copies;
  const sheets = (input.duplex ? Math.ceil(pages / 2) : pages) * copies;
  const tier = printTierFor(sides);
  const rate = tier[input.colour];
  const printingKes = Math.ceil(sides * rate);
  const finishingKes = finishing[input.finish].perCopyKes * copies;
  return { sides, sheets, rate, printingKes, finishingKes, totalKes: printingKes + finishingKes, next: nextPrintTier(sides) };
}

export const scanRates = {
  walkIn: { label: "Walk-in scan to PDF or email (A4)", perPageKes: 10 },
  bulk: { label: "Bulk digitisation, searchable PDF, named files", perPageKes: 4 },
  large: { label: "A3 and large drawings", perPageKes: 50 },
} as const;
export const BULK_SCAN_FROM_PAGES = 1000;
export const SCAN_PICKUP_KES = 1000;
export const FREE_PICKUP_FROM_PAGES = 5000;
/** A standard archive box holds about 2,500 A4 sheets. */
export const PAGES_PER_ARCHIVE_BOX = 2500;
/** Pages a scanning station prepares, scans and checks in a working day. */
export const SCAN_PAGES_PER_DAY = 4000;

export type ScanInput = { a4Pages: number; largePages: number; pickup: boolean };

export function quoteScan(input: ScanInput) {
  const a4 = Math.max(0, Math.floor(input.a4Pages));
  const large = Math.max(0, Math.floor(input.largePages));
  const bulk = a4 >= BULK_SCAN_FROM_PAGES;
  const a4Rate = bulk ? scanRates.bulk.perPageKes : scanRates.walkIn.perPageKes;
  const a4Kes = a4 * a4Rate;
  const largeKes = large * scanRates.large.perPageKes;
  const pickupKes = input.pickup && a4 + large < FREE_PICKUP_FROM_PAGES ? SCAN_PICKUP_KES : 0;
  const workingDays = Math.max(1, Math.ceil((a4 + large) / SCAN_PAGES_PER_DAY));
  const boxesFreed = Math.round(((a4 + large) / PAGES_PER_ARCHIVE_BOX) * 10) / 10;
  return { bulk, a4Rate, a4Kes, largeKes, pickupKes, totalKes: a4Kes + largeKes + pickupKes, workingDays, boxesFreed };
}

export type WebPackage = { slug: "landing" | "business" | "shop"; name: string; priceKes: number; days: number; bestFor: string; includes: string[] };

export const webPackages: WebPackage[] = [
  {
    slug: "landing",
    name: "Landing page",
    priceKes: 25_000,
    days: 7,
    bestFor: "A new business, an event or a single product",
    includes: ["One scrolling page", "WhatsApp chat button and contact form", "Google-ready titles and descriptions", "Domain and hosting for the first year"],
  },
  {
    slug: "business",
    name: "Business website",
    priceKes: 45_000,
    days: 14,
    bestFor: "SMEs, schools, churches, SACCOs and NGOs",
    includes: ["Up to 6 pages", "Mobile-first design that loads fast on 3G", "Google Business Profile set up", "Domain, hosting and business email for the first year"],
  },
  {
    slug: "shop",
    name: "Online shop",
    priceKes: 99_000,
    days: 28,
    bestFor: "Shops ready to sell and take payment online",
    includes: ["Product catalogue with search", "Cart and M-Pesa checkout", "Order dashboard and email alerts", "Domain, hosting and SSL for the first year"],
  },
];

export const WEB_CARE_MONTHLY_KES = 2_500;
export const WEB_EXTRA_HOUR_KES = 1_500;
export const WEB_REVISION_ROUNDS = 2;
export const DEPOSIT_PERCENT = 60;
/** Print and scan jobs above this start with a deposit, so large runs never go out unpaid. */
export const DEPOSIT_FROM_KES = 10_000;

/** Optional add-ons the website cost builder offers on top of a package. */
export const webAddOns = [
  { id: "pages", label: "Extra page", priceKes: 4_000, perUnit: true },
  { id: "booking", label: "Online booking or appointments", priceKes: 12_000, perUnit: false },
  { id: "blog", label: "Blog or news section", priceKes: 6_000, perUnit: false },
  { id: "swahili", label: "Kiswahili version", priceKes: 8_000, perUnit: false },
  { id: "logo", label: "Logo design", priceKes: 5_000, perUnit: false },
  { id: "photos", label: "Product photos (up to 20)", priceKes: 7_000, perUnit: false },
] as const;
export type WebAddOnId = (typeof webAddOns)[number]["id"];

export function quoteWebsite(packageSlug: WebPackage["slug"], addOns: Partial<Record<WebAddOnId, number>>, care: boolean) {
  const pkg = webPackages.find((item) => item.slug === packageSlug) ?? webPackages[0];
  const extras = webAddOns.map((addOn) => {
    const units = Math.max(0, Math.floor(addOns[addOn.id] ?? 0));
    return { ...addOn, units, kes: addOn.perUnit ? addOn.priceKes * units : units > 0 ? addOn.priceKes : 0 };
  });
  const buildKes = pkg.priceKes + extras.reduce((sum, item) => sum + item.kes, 0);
  return { pkg, extras: extras.filter((item) => item.kes > 0), buildKes, depositKes: Math.ceil((buildKes * DEPOSIT_PERCENT) / 100), monthlyKes: care ? WEB_CARE_MONTHLY_KES : 0 };
}

const graphicDesign = productBySlug("graphic-design-service");

export type ServiceSlug = "web-design" | "bulk-printing" | "scanning" | "graphic-design" | "tenders";

export type Service = {
  slug: ServiceSlug;
  href: string;
  title: string;
  line: string;
  /** Starting price, or null for work quoted per job. */
  fromKes: number | null;
  unit: string;
  serviceType: string;
  who: string;
  turnaround: string;
};

/** Every service beyond the print shop, in the order menus and pages show them. */
export const services: Service[] = [
  { slug: "web-design", href: "/web-design", title: "Website design", line: "Business websites and online shops with M-Pesa checkout, built and hosted for you.", fromKes: webPackages[0].priceKes, unit: "per website", serviceType: "Website design", who: "Schools, Saccos, churches and small businesses", turnaround: `Live in ${webPackages[0].days} to ${webPackages[webPackages.length - 1].days} days` },
  { slug: "bulk-printing", href: "/bulk-printing", title: "Bulk document printing", line: "Upload a PDF, see the price instantly, and we print, bind and deliver.", fromKes: printTiers[printTiers.length - 1].bw, unit: "per page", serviceType: "Document printing", who: "Offices, schools, students and Saccos", turnaround: "Most jobs in 1 to 3 working days" },
  { slug: "scanning", href: "/scanning", title: "Scanning and digitisation", line: "Paper files turned into named, searchable PDFs, collected from your office.", fromKes: scanRates.bulk.perPageKes, unit: "per page", serviceType: "Document scanning", who: "HR offices, Saccos, law firms and clinics", turnaround: `About ${SCAN_PAGES_PER_DAY.toLocaleString("en-KE")} pages a day` },
  { slug: "graphic-design", href: "/product/graphic-design-service", title: "Graphic design", line: "Logos, flyers, social posts and print-ready artwork when you have no design yet.", fromKes: graphicDesign?.fromKes ?? null, unit: "per design", serviceType: "Graphic design", who: "Anyone who needs artwork before printing", turnaround: "Proofs on WhatsApp before we print" },
  { slug: "tenders", href: "/tenders", title: "Tender bids", line: "Bid documents, compliance papers, tender alerts, printing and delivery to the box.", fromKes: null, unit: "", serviceType: "Tender preparation", who: "Companies bidding for public and private tenders", turnaround: "Best started 10 days before closing" },
];

/** One short price line for menus and cards: "From KES 25,000 per website" or "Fixed quote per tender". */
export function servicePriceLabel(service: Service) {
  if (service.fromKes === null) return service.slug === "tenders" ? "Fixed quote per tender" : "Quoted per job";
  return `From KES ${service.fromKes.toLocaleString("en-KE")} ${service.unit}`.trim();
}

export function serviceBySlug(slug: ServiceSlug) {
  return services.find((service) => service.slug === slug)!;
}

