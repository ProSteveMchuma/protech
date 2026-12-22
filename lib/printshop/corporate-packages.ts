import { gifts, giftSlug } from "./gifts.ts";
import { priceBooks } from "./pricebook.ts";

// Per-person packages for companies. Nothing here carries a price of its own: every line is read
// from the price book or the gift list, so a package always equals buying its items separately.

export type PackageLine =
  /** Apparel priced by quantity tier, e.g. T-shirts get cheaper per piece at 20, 50 and 100. */
  | { kind: "tiered"; slug: string; tier: string; label: string; perPerson?: number }
  /** An item with one price per piece, from a price-book variation or the gift list. */
  | { kind: "unit"; slug: string; label: string; variation?: Record<string, string>; perPerson?: number };

export type CorporatePackage = {
  slug: string;
  name: string;
  line: string;
  family: "kit" | "tier";
  tier?: "Bronze" | "Silver" | "Gold";
  image: string;
  lines: PackageLine[];
};

export const PACKAGE_HEADCOUNTS = [20, 50, 100] as const;

const gift = (code: string) => {
  const item = gifts.find((entry) => entry.code === code);
  if (!item) throw new Error(`Unknown gift ${code}`);
  return item;
};
const giftLine = (code: string, label: string): PackageLine => ({ kind: "unit", slug: giftSlug(gift(code)), label });
const diary = (size: "A4" | "B5" | "A5"): PackageLine => ({ kind: "unit", slug: "branded-2027-diary", label: `Branded 2027 diary, ${size}`, variation: { Size: `${size} Size` } });
const tee: PackageLine = { kind: "tiered", slug: "branded-t-shirt", tier: "Round Neck", label: "Branded T-shirt, round neck" };
const polo = (count = 1): PackageLine => ({ kind: "tiered", slug: "branded-t-shirt", tier: "Polo", label: count > 1 ? `${count} branded polo shirts` : "Branded polo shirt", perPerson: count });
const hoodie: PackageLine = { kind: "unit", slug: "branded-hoodies", label: "Branded fleece hoodie, S or M", variation: { Size: "Medium" } };

export const corporatePackages: CorporatePackage[] = [
  {
    slug: "new-year-desk-kit",
    name: "New Year Desk Kit",
    line: "For every desk on the first day of 2027.",
    family: "kit",
    image: "/images/diaries/a5-03a.jpg",
    lines: [diary("A5"), giftLine("PP-MG-06", "Classic white mug, branded"), giftLine("PP-PN-06", "Metal pen MP19, branded")],
  },
  {
    slug: "staff-essentials-kit",
    name: "Staff Essentials Kit",
    line: "A welcome pack for new and existing staff.",
    family: "kit",
    image: "/images/gifts/pp-mg-06.jpg",
    lines: [tee, giftLine("PP-MG-06", "Classic white mug, branded"), giftLine("PP-NB-25", "Notebook A5 039, branded"), giftLine("PP-PN-06", "Metal pen MP19, branded"), giftLine("PP-ID-03", "Lanyard LY003, printed")],
  },
  {
    slug: "onboarding-kit",
    name: "Onboarding Kit",
    line: "Everything a new hire carries in week one.",
    family: "kit",
    image: "/images/gifts/pp-dw-14.jpg",
    lines: [tee, giftLine("PP-DW-14", "Thermal flask 005, 500 ml, branded"), giftLine("PP-NB-11", "Eco A5 notebook GF031, branded"), giftLine("PP-PN-03", "Metal pen MP04, branded"), giftLine("PP-ID-01", "Lanyard LY001 with badge reel"), giftLine("PP-BG-08", "Canvas tote CB006, branded")],
  },
  {
    slug: "team-wardrobe-pack",
    name: "Team Wardrobe Pack",
    line: "Two polos and a hoodie for every team member.",
    family: "kit",
    image: "/images/merch/kn-15-6.jpg",
    lines: [polo(2), hoodie],
  },
  {
    slug: "bronze-staff-package",
    name: "Bronze Staff Package",
    line: "A shirt, a diary and a pen: the year-start basics for the whole team.",
    family: "tier",
    tier: "Bronze",
    image: "/images/diaries/a5-02.jpg",
    lines: [tee, diary("A5"), giftLine("PP-PN-06", "Metal pen MP19, branded")],
  },
  {
    slug: "silver-staff-package",
    name: "Silver Staff Package",
    line: "Polo, B5 diary and a thermal flask for staff who meet clients.",
    family: "tier",
    tier: "Silver",
    image: "/images/diaries/b5-lat.jpg",
    lines: [polo(), diary("B5"), giftLine("PP-DW-14", "Thermal flask 005, 500 ml, branded"), giftLine("PP-PN-03", "Metal pen MP04, branded")],
  },
  {
    slug: "gold-staff-package",
    name: "Gold Staff Package",
    line: "Hoodie, A4 diary and a boxed executive set for managers and top performers.",
    family: "tier",
    tier: "Gold",
    image: "/images/gifts/pp-gs-04.jpg",
    lines: [hoodie, diary("A4"), giftLine("PP-GS-04", "Executive Set GF030: notebook, thermal mug, pen, keyholder")],
  },
];

function lineTotal(line: PackageLine, people: number): number {
  const pieces = people * (line.perPerson ?? 1);
  const entry = priceBooks[line.slug];
  if (line.kind === "tiered") {
    const tiers = entry?.groups?.find((group) => group.label === line.tier)?.tiers;
    const exact = tiers?.find((tier) => tier.qty === pieces);
    if (exact) return exact.total;
    // Between listed tiers, charge the per-piece rate of the largest tier already reached.
    const reached = tiers?.filter((tier) => tier.qty <= pieces).at(-1);
    if (!reached) throw new Error(`No ${line.tier} price for ${pieces} of ${line.slug}`);
    return Math.round((reached.total / reached.qty) * pieces);
  }
  if (line.variation) {
    const match = entry?.variations?.find((item) => Object.entries(line.variation!).every(([key, value]) => item.attrs[key] === value));
    if (!match) throw new Error(`No price for ${line.slug} ${JSON.stringify(line.variation)}`);
    return match.price * pieces;
  }
  const item = gifts.find((entry) => giftSlug(entry) === line.slug);
  if (!item) throw new Error(`No price for ${line.slug}`);
  return item.priceKes * pieces;
}

/** Package price for a headcount: the exact sum of buying each line separately, no discount. */
export function packageQuote(pkg: CorporatePackage, people: number) {
  const lines = pkg.lines.map((line) => ({ ...line, totalKes: lineTotal(line, people) }));
  const totalKes = lines.reduce((sum, line) => sum + line.totalKes, 0);
  return { people, totalKes, perPersonKes: Math.round(totalKes / people), lines };
}

export function packageBySlug(slug: string) {
  return corporatePackages.find((pkg) => pkg.slug === slug);
}
