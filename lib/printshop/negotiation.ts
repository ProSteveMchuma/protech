// Rules for the "Make an offer" negotiator. Pure functions: the API runs them on the server with
// prices it recalculates itself, so a customer can never talk or tamper a price below the floor.

/** Largest discount allowed by order size. Below the first band there is no negotiation. */
export const OFFER_BANDS = [
  { fromKes: 20_000, maxPercent: 5 },
  { fromKes: 100_000, maxPercent: 8 },
];
export const OFFER_MIN_SUBTOTAL_KES = OFFER_BANDS[0].fromKes;
export const OFFER_MAX_ROUNDS = 3;
/** Hours a negotiated price is held before the quote expires. */
export const OFFER_HOLD_HOURS = 48;
/** Days a standard quotation stays valid. */
export const QUOTE_VALID_DAYS = 14;

/** Value-adds the bot offers instead of more money off, in the order it offers them. */
export const OFFER_EXTRAS = [
  "Free artwork design and a digital proof",
  "Priority turnaround at no extra cost",
  "A free printed sample before the full run",
] as const;

export function maxDiscountPercent(subtotalKes: number) {
  return [...OFFER_BANDS].reverse().find((band) => subtotalKes >= band.fromKes)?.maxPercent ?? 0;
}

/** Lowest price the bot may agree to, rounded up to the next KES 50. */
/** The bot's first counter: halfway between the full price and the floor. */
export function firstCounter(subtotalKes: number) {
  return Math.ceil((subtotalKes - (subtotalKes - floorPrice(subtotalKes)) / 2) / 50) * 50;
}

export function floorPrice(subtotalKes: number) {
  const percent = maxDiscountPercent(subtotalKes);
  return Math.ceil((subtotalKes * (1 - percent / 100)) / 50) * 50;
}

export type Negotiation = {
  decision: "not_eligible" | "accept" | "counter" | "final";
  priceKes: number;
  discountKes: number;
  extras: string[];
  message: string;
};

const kes = (value: number) => `KES ${value.toLocaleString("en-KE")}`;

/**
 * One round of haggling. Round 1 counters halfway to the floor, round 2 meets the floor,
 * round 3 holds the floor and adds every extra. Any offer at or above what the bot would
 * counter with is accepted as offered, so customers are never charged more than they asked.
 */
export function negotiate(subtotalKes: number, offerKes: number, round: number): Negotiation {
  const floor = floorPrice(subtotalKes);
  if (maxDiscountPercent(subtotalKes) === 0) {
    return { decision: "not_eligible", priceKes: subtotalKes, discountKes: 0, extras: [], message: `Offers open on orders from ${kes(OFFER_MIN_SUBTOTAL_KES)}. Your price of ${kes(subtotalKes)} is already our best for this size of order.` };
  }
  const offer = Math.max(0, Math.round(offerKes));
  const r = Math.min(Math.max(1, Math.floor(round)), OFFER_MAX_ROUNDS);
  const counter = r === 1 ? firstCounter(subtotalKes) : floor;

  if (offer >= subtotalKes) {
    return { decision: "accept", priceKes: subtotalKes, discountKes: 0, extras: [OFFER_EXTRAS[0]], message: `That's our full price, so let's add ${OFFER_EXTRAS[0].toLowerCase()} on us. Deal at ${kes(subtotalKes)}.` };
  }
  if (offer >= counter) {
    return { decision: "accept", priceKes: offer, discountKes: subtotalKes - offer, extras: [], message: `Deal. ${kes(offer)} it is. I'll lock that in for ${OFFER_HOLD_HOURS} hours.` };
  }
  if (r === 1) {
    return { decision: "counter", priceKes: counter, discountKes: subtotalKes - counter, extras: [OFFER_EXTRAS[0]], message: `I can't go that low on materials and print, but I can do ${kes(counter)} and include ${OFFER_EXTRAS[0].toLowerCase()}.` };
  }
  if (r === 2) {
    return { decision: "counter", priceKes: floor, discountKes: subtotalKes - floor, extras: [...OFFER_EXTRAS], message: `Let me stretch: ${kes(floor)} is the lowest I'm allowed for this order, and I'll add all three extras: ${OFFER_EXTRAS.map((item) => item.toLowerCase()).join("; ")}.` };
  }
  return { decision: "final", priceKes: floor, discountKes: subtotalKes - floor, extras: [...OFFER_EXTRAS], message: `${kes(floor)} with all three extras is truly my final price. Shall I lock it in?` };
}

/** Server check before a negotiated price is written onto a quote. */
export function priceAllowed(subtotalKes: number, agreedKes: number) {
  return Number.isFinite(agreedKes) && agreedKes <= subtotalKes && agreedKes >= floorPrice(subtotalKes);
}

/** Extras that go with an agreed price: the deeper the discount, the more the bot had to give. */
export function extrasFor(subtotalKes: number, agreedKes: number): string[] {
  if (agreedKes >= subtotalKes || agreedKes === firstCounter(subtotalKes)) return [OFFER_EXTRAS[0]];
  return agreedKes <= floorPrice(subtotalKes) ? [...OFFER_EXTRAS] : [];
}
