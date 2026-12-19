import { giftCategories, gifts, type Gift } from "./gifts.ts";

// Ways to browse the gift catalogue besides by category. Corporate buyers shop to a budget per
// head or for an occasion, so the gifts page leads with those, and each has a page of its own.
export type GiftShelf = { slug: string; title: string; blurb: string; kind: "category" | "budget" | "occasion" | "new"; items: Gift[]; cover?: Gift };

const inCategory = (...slugs: string[]) => (gift: Gift) => slugs.includes(gift.category);
const priced = (min: number, max: number) => (gift: Gift) => gift.priceKes >= min && gift.priceKes < max;

export const budgetShelves = [
  { slug: "under-1000", title: "Under KES 1,000", blurb: "Pens, notebooks, mugs, bottles and event items for staff packs and big giveaways.", test: priced(0, 1000) },
  { slug: "1000-to-3000", title: "KES 1,000 to 3,000", blurb: "Thermal flasks, executive notebooks and starter gift sets for staff and clients.", test: priced(1000, 3000) },
  { slug: "3000-to-5000", title: "KES 3,000 to 5,000", blurb: "Boxed executive sets, power banks and desk sets for managers and key clients.", test: priced(3000, 5000) },
  { slug: "vip-5000-plus", title: "VIP, KES 5,000 and up", blurb: "Premium sets, wireless chargers and desk organizers for directors and VIP clients.", test: priced(5000, Infinity) },
] as const;

export const occasionShelves = [
  {
    slug: "staff-christmas",
    cover: "PP-GS-12",
    title: "Staff Christmas gifts",
    blurb: "Useful gifts your team will keep on their desks all year, from mugs to boxed sets under KES 3,500.",
    test: (gift: Gift) => inCategory("drinkware", "mugs", "gift-sets", "notebooks")(gift) && gift.priceKes <= 3500,
  },
  {
    slug: "conference-packs",
    cover: "PP-BG-04",
    title: "Conference and event packs",
    blurb: "Bags, notebooks, pens and lanyards that delegates carry around the venue with your logo on show.",
    test: (gift: Gift) => inCategory("bags", "id", "pens")(gift) || (gift.category === "notebooks" && gift.priceKes < 1000),
  },
  {
    slug: "vip-clients",
    cover: "PP-GS-03",
    title: "VIP client gifts",
    blurb: "Executive sets, tech and desk pieces that say thank you to the clients who matter most.",
    test: (gift: Gift) => (inCategory("gift-sets", "tech", "organizers")(gift) && gift.priceKes >= 3000),
  },
  {
    slug: "long-service-awards",
    cover: "PP-OR-01",
    title: "Long-service awards",
    blurb: "Desk organizers, premium sets and keepsakes with the staff member's name and years of service.",
    test: (gift: Gift) => inCategory("organizers", "gift-sets")(gift) && gift.priceKes >= 4000,
  },
] as const;

// Codes from this number on in each range came from the December 2026 supplier catalogue.
const firstNew: Record<string, number> = { NB: 2, PN: 19, DW: 25, DK: 14, ID: 15, BG: 18, OR: 7, MG: 10 };
export function isNewGift(gift: Gift) {
  const [, range, number] = gift.code.split("-");
  return range in firstNew && Number(number) >= firstNew[range];
}

/** Takes items from each category in turn so a mixed shelf does not open with ten pens. */
export function mixCategories(items: Gift[]) {
  const queues = giftCategories.map((category) => items.filter((gift) => gift.category === category.slug));
  const mixed: Gift[] = [];
  for (let i = 0; mixed.length < items.length; i++) for (const queue of queues) if (queue[i]) mixed.push(queue[i]);
  return mixed;
}

export function allGiftShelves(): GiftShelf[] {
  return [
    ...giftCategories.map((c) => ({ slug: c.slug, title: c.title, blurb: c.blurb, kind: "category" as const, items: gifts.filter((g) => g.category === c.slug) })),
    ...budgetShelves.map((b) => ({ slug: b.slug, title: b.title, blurb: b.blurb, kind: "budget" as const, items: mixCategories(gifts.filter(b.test)) })),
    ...occasionShelves.map((o) => ({ slug: o.slug, title: o.title, blurb: o.blurb, kind: "occasion" as const, items: mixCategories(gifts.filter(o.test)), cover: gifts.find((g) => g.code === o.cover) })),
    { slug: "new-in", title: "New in", blurb: "Notebooks, pens, flasks and desk pieces just added to the range.", kind: "new" as const, items: mixCategories(gifts.filter(isNewGift)) },
  ].filter((shelf) => shelf.items.length);
}

export function giftShelf(slug: string) {
  return allGiftShelves().find((shelf) => shelf.slug === slug);
}

export type GiftSort = "featured" | "price-asc" | "price-desc";
export function sortGifts(items: Gift[], sort: GiftSort) {
  if (sort === "price-asc") return [...items].sort((a, b) => a.priceKes - b.priceKes);
  if (sort === "price-desc") return [...items].sort((a, b) => b.priceKes - a.priceKes);
  return items;
}
