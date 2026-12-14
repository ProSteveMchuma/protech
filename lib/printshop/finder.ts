import type { ServiceSlug } from "./services.ts";

// The need finder turns two taps (who the customer is, what is coming up) into a starter kit.
// Customers rarely know product names; they know their situation ("we are opening a shop",
// "AGM next month"), so kits are keyed on situations and then tuned to the buyer.

export type FinderWho = "business" | "company" | "school" | "sacco" | "church" | "ngo" | "event" | "personal";
export type FinderNeed = "launch" | "newyear" | "meeting" | "celebration" | "gifts" | "everyday" | "tender";

export const finderWho: { key: FinderWho; label: string; hint: string }[] = [
  { key: "business", label: "Small business or shop", hint: "Salon, shop, restaurant, hustle" },
  { key: "company", label: "Company or office", hint: "Corporate, agency, firm" },
  { key: "school", label: "School or college", hint: "Primary, secondary, college" },
  { key: "sacco", label: "Sacco or chama", hint: "Members, AGM, branches" },
  { key: "church", label: "Church or ministry", hint: "Services, events, outreach" },
  { key: "ngo", label: "NGO or project", hint: "Programmes, donors, visibility" },
  { key: "event", label: "Event organiser", hint: "Weddings, launches, conferences" },
  { key: "personal", label: "Just me", hint: "Personal or family" },
];

export const finderNeeds: { key: FinderNeed; label: string; hint: string }[] = [
  { key: "launch", label: "Opening or launching", hint: "New shop, brand or product" },
  { key: "newyear", label: "New year or new term", hint: "Diaries, calendars, stationery" },
  { key: "meeting", label: "AGM, meeting or conference", hint: "Reports, kits, venue branding" },
  { key: "celebration", label: "Event or celebration", hint: "Wedding, graduation, fun day" },
  { key: "gifts", label: "Gifts for staff or clients", hint: "Branded, from 1 piece" },
  { key: "everyday", label: "Everyday printing", hint: "Documents, receipts, stickers" },
  { key: "tender", label: "Bidding for a tender", hint: "Bid documents and printing" },
];

type KitPart = { products: string[]; services: ServiceSlug[]; tip?: string };

const needKits: Record<FinderNeed, KitPart & { title: string; tip: string }> = {
  launch: {
    title: "Launch kit",
    products: ["business-cards-printing", "flyers-printing", "roll-up-banner-printing", "vinyl-sticker-printing", "branded-t-shirt"],
    services: ["web-design", "graphic-design"],
    tip: "Order the banner and flyers together so the launch day looks like one brand.",
  },
  newyear: {
    title: "New year kit",
    products: ["branded-2027-diary", "2027-calendar-printing", "letterheads-printing", "notebook-printing", "branded-pens"],
    services: ["bulk-printing"],
    tip: "Diaries and calendars run out fast in December and January. Order early.",
  },
  meeting: {
    title: "Meeting kit",
    products: ["booklet-magazines-printing", "nametags", "notebook-printing", "branded-pens", "roll-up-banner-printing", "table-cloth-printing"],
    services: ["bulk-printing", "scanning"],
    tip: "Send the number of delegates and we quote one price per delegate.",
  },
  celebration: {
    title: "Event kit",
    products: ["adjustable-backdrop-banner-printing", "selfie-frames", "branded-t-shirt", "branded-wristbands", "custom-flag-printing", "posters-printing"],
    services: ["graphic-design"],
    tip: "A backdrop and selfie frame give guests photos that carry your name long after the day.",
  },
  gifts: {
    title: "Gift kit",
    products: ["branded-2027-diary", "pp-mg-06-classic-white-mug", "pp-dw-11-thermal-flask-tf17", "pp-pn-01-metal-pen-mp07", "pp-gs-01-executive-set-014"],
    services: [],
    tip: "Every gift can be branded from 1 piece, so you can mix items per person.",
  },
  everyday: {
    title: "Everyday kit",
    products: ["receipt-books-printing", "letterheads-printing", "adhesive-label-stickers-printing", "envelopes-printing", "business-cards-printing"],
    services: ["bulk-printing", "scanning"],
    tip: "Upload a PDF on the bulk printing page to see the price instantly.",
  },
  tender: {
    title: "Tender kit",
    products: ["presentation-folders-printing", "spiral-binding-services", "letterheads-printing"],
    services: ["tenders", "bulk-printing"],
    tip: "Start 10 days before closing. We prepare, print, bind and deliver the bid.",
  },
};

const whoExtras: Record<FinderWho, KitPart> = {
  business: { products: ["branded-kraft-bags", "rigid-sign-boards-printing"], services: ["web-design"] },
  company: { products: ["branded-caps", "presentation-folders-printing"], services: ["web-design", "scanning"] },
  school: { products: ["certificates-printing", "branded-hoodies"], services: ["bulk-printing"] },
  sacco: { products: ["branded-drawstring-bags", "receipt-books-printing"], services: ["scanning", "bulk-printing"] },
  church: { products: ["booklet-magazines-printing", "banner-printing"], services: ["bulk-printing"] },
  ngo: { products: ["reflector-jackets-printing", "branded-caps"], services: ["bulk-printing"] },
  event: { products: ["tent-cards-printing", "branded-wristbands"], services: ["graphic-design"] },
  personal: { products: ["wedding-cards-printing", "photo-framing"], services: ["graphic-design"] },
};

/** One line on why each product belongs in a kit. */
export const kitReasons: Record<string, string> = {
  "business-cards-printing": "Hand one to every customer you meet",
  "flyers-printing": "Spread the word around the area",
  "roll-up-banner-printing": "Stands at the door or the stage, folds into a bag",
  "vinyl-sticker-printing": "Brand doors, windows, packaging and products",
  "branded-t-shirt": "Your team looks like one team",
  "branded-2027-diary": "Used every day of 2027, with your name on it",
  "2027-calendar-printing": "Hangs on walls all year",
  "letterheads-printing": "Official letters and invoices that look the part",
  "notebook-printing": "Useful, kept, and branded",
  "branded-pens": "The cheapest way to put your name in many hands",
  "booklet-magazines-printing": "Reports, programmes and agendas",
  nametags: "Everyone knows who is who",
  "table-cloth-printing": "Branded top table or stand",
  "adjustable-backdrop-banner-printing": "The photo wall everyone poses in front of",
  "selfie-frames": "Guests post your name for you",
  "branded-wristbands": "Entry control that doubles as branding",
  "custom-flag-printing": "Visible from far away",
  "posters-printing": "Notices and adverts on walls",
  "pp-mg-06-classic-white-mug": "Used daily on every desk",
  "pp-dw-11-thermal-flask-tf17": "A gift people actually carry",
  "pp-pn-01-metal-pen-mp07": "A small gift that still feels premium",
  "pp-gs-01-executive-set-014": "The full gift set for VIPs",
  "receipt-books-printing": "Numbered receipts for every sale",
  "adhesive-label-stickers-printing": "Label products, files and parcels",
  "envelopes-printing": "Branded post and payslips",
  "presentation-folders-printing": "Hand over documents in a branded folder",
  "spiral-binding-services": "Bind bid documents and reports",
  "branded-kraft-bags": "Every customer walks out advertising you",
  "rigid-sign-boards-printing": "A sign that lasts outdoors",
  "branded-caps": "Field teams and giveaways",
  "certificates-printing": "Prize day and graduation",
  "branded-hoodies": "House and class wear",
  "branded-drawstring-bags": "Delegate and member kits",
  "banner-printing": "Outdoor banners for services and events",
  "reflector-jackets-printing": "Field visibility and safety",
  "tent-cards-printing": "Table numbers and names",
  "wedding-cards-printing": "Invitations guests keep",
  "photo-framing": "Frame the moments that matter",
};

export type Kit = { title: string; whoLabel: string; needLabel: string; tip: string; products: string[]; services: ServiceSlug[] };

export function isFinderWho(value: string | null | undefined): value is FinderWho {
  return finderWho.some((item) => item.key === value);
}
export function isFinderNeed(value: string | null | undefined): value is FinderNeed {
  return finderNeeds.some((item) => item.key === value);
}

export function recommendKit(who: FinderWho, need: FinderNeed, limit = 7): Kit {
  const base = needKits[need];
  const extra = whoExtras[who];
  // Personal buyers rarely need office kits; lead with what fits them.
  const order = who === "personal" && need !== "gifts" ? [...extra.products, ...base.products] : [...base.products, ...extra.products];
  const products = [...new Set(order)].slice(0, limit);
  const services = [...new Set([...base.services, ...extra.services])].slice(0, 2);
  return {
    title: base.title,
    whoLabel: finderWho.find((item) => item.key === who)!.label,
    needLabel: finderNeeds.find((item) => item.key === need)!.label,
    tip: base.tip,
    products,
    services,
  };
}
