import type { ServiceSlug } from "./services.ts";
import { formatKes, FREE_DELIVERY_FROM_KES, OUTSIDE_NAIROBI_DELIVERY_KES } from "./pricing.ts";

// Landing pages for the buyer groups ProPrint sells to. Each targets the phrases those buyers
// search for ("sacco agm materials", "corporate gifts kenya", "school branding") rather than
// product names, and links them to the products they usually order together.
export type Solution = {
  slug: string;
  nav: string;
  h1: string;
  seoTitle: string;
  description: string;
  intro: string[];
  includes: string[];
  products: string[];
  faqs: { q: string; a: string }[];
  /** Office services this buyer usually needs alongside print. */
  services?: ServiceSlug[];
};

export const solutions: Solution[] = [
  {
    slug: "sacco-agm-materials",
    services: ["bulk-printing", "scanning", "web-design"],
    nav: "Sacco AGM materials",
    h1: "Sacco AGM materials and delegate kits",
    seoTitle: "Sacco AGM Materials, Delegate Kits and Banners in Kenya",
    description: "AGM booklets, delegate bags, notebooks, pens, branded T-shirts, name tags and venue banners for Saccos, delivered to any county with a per-delegate quote.",
    intro: [
      "An AGM usually means chasing four or five suppliers in the same fortnight: one for the annual report, another for T-shirts, another for the backdrop. ProPrint prints and brands the whole meeting from one order, so the reports, delegate kits and venue branding arrive together and match.",
      "Tell us the number of delegates, the date and the venue. We quote per delegate, send proofs for approval, and deliver to the venue or to branch offices anywhere in Kenya.",
    ],
    includes: [
      "AGM reports, notices and agenda booklets",
      "Delegate kits: bag, notebook and pen",
      "Branded T-shirts, polos and caps for delegates and staff",
      "Name tags, certificates and voting cards",
      "Roll-up banners, backdrops and table cloths for the venue",
      "2027 diaries and calendars for members and the board",
    ],
    products: ["booklet-magazines-printing", "branded-drawstring-bags", "notebook-printing", "branded-pens", "branded-t-shirt", "branded-caps", "nametags", "roll-up-banner-printing", "adjustable-backdrop-banner-printing", "table-cloth-printing"],
    faqs: [
      { q: "Can you quote per delegate?", a: "Yes. Send the number of delegates and what each one receives, and we return a per-delegate price plus the venue branding as a separate line." },
      { q: "How early should a Sacco order AGM materials?", a: "Two to three weeks before the AGM leaves time for proofs and delivery. Reports and T-shirts can be done faster when the artwork is ready." },
      { q: "Do you deliver to branch offices?", a: "Yes. We deliver to all 47 counties, so delegates' kits can go to branches or straight to the venue." },
      { q: "Can you invoice the Sacco?", a: "Yes. We issue a quotation and invoice, and payment is by M-Pesa Paybill or bank transfer on the invoice." },
    ],
  },
  {
    slug: "school-branding",
    services: ["bulk-printing", "web-design", "scanning"],
    nav: "School branding",
    h1: "School branding, house T-shirts and certificates",
    seoTitle: "School Branding in Kenya: House T-Shirts and Certificates",
    description: "House and sports T-shirts, hoodies, caps, certificates, prize-day programmes and sports-day banners for schools, delivered across Kenya before term starts.",
    intro: [
      "Schools need print in waves: house kits at the start of term, certificates and programmes for prize day, banners for sports day and graduation. ProPrint handles each wave from one supplier, with your crest and colours kept consistent across every item.",
      "Send the crest and the list of items. We quote by quantity and deliver to the school, including boarding schools outside Nairobi.",
    ],
    includes: [
      "House and sports T-shirts, hoodies and caps",
      "Club and team jerseys",
      "Certificates, report covers and prize-day programmes",
      "Roll-up banners and backdrops for open days and graduation",
      "Branded diaries, notebooks and calendars",
      "Name tags and wristbands for events",
    ],
    products: ["branded-t-shirt", "branded-hoodies", "branded-caps", "branded-jerseys-for-clubs", "certificates-printing", "booklet-magazines-printing", "roll-up-banner-printing", "branded-2027-diary"],
    faqs: [
      { q: "Can you print T-shirts in each house colour?", a: "Yes. Order each house as its own line with the colour and sizes, and we print the crest and house name on each." },
      { q: "Do you deliver to boarding schools outside Nairobi?", a: `Yes. Delivery outside Nairobi is ${formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} and free on orders over ${formatKes(FREE_DELIVERY_FROM_KES)}.` },
      { q: "Can you work from our school crest?", a: "Yes. A vector file is best. If you only have a photo of the crest, we can redraw it for print as part of design support." },
    ],
  },
  {
    slug: "corporate-gifts",
    services: ["graphic-design"],
    nav: "Corporate gifts",
    h1: "Corporate gifts and branded merchandise",
    seoTitle: "Corporate Gifts and Branded Merchandise in Kenya",
    description: "Branded mugs, flasks, water bottles, notebooks, diaries, pens, umbrellas and tote bags for staff, clients and events, delivered across Kenya.",
    intro: [
      "Year-end gifts, client hampers, staff welcome packs and conference giveaways all work better with your logo on something people use every day. ProPrint brands mugs, flasks, bottles, notebooks, diaries, pens, umbrellas and bags, from a handful of executive gifts to a few hundred event packs.",
      "Pick the items, send the logo and quantities, and approve a proof before we print. Mixed gift packs can be packed and delivered together.",
    ],
    includes: [
      "Mugs, thermal flasks, travel mugs and water bottles",
      "Branded 2027 diaries, journals and notebooks",
      "Pens, keyholders and mouse pads",
      "Umbrellas, caps and tote bags",
      "Packed gift sets for staff and clients",
    ],
    products: ["pp-mg-06-classic-white-mug", "pp-dw-02-thermal-mug-650-ml-with-straw", "pp-dw-14-thermal-flask-005-500-ml", "pp-dw-16-metal-water-bottle-002-800-ml", "branded-2027-diary", "branded-journals-and-planners", "branded-pens", "pp-ot-03-golf-umbrella-001", "pp-bg-08-canvas-tote-cb006", "pp-kh-01-metal-and-leather-keyholder"],
    faqs: [
      { q: "What is the minimum order for branded gifts?", a: "Most gift items can be ordered from one piece. A few, such as pens and keyholders, have small minimums shown on the product." },
      { q: "Can you pack mixed gift sets?", a: "Yes. Order the items together and tell us how to group them, and we pack each set for delivery." },
      { q: "How long do branded gifts take?", a: "Standard production is about 3 business days after proof approval. Larger gift runs may need a little longer, and we confirm the date on the quote." },
    ],
  },
  {
    slug: "campaign-materials",
    services: ["graphic-design", "web-design"],
    nav: "Campaign materials",
    h1: "Campaign materials printing",
    seoTitle: "Campaign Materials Printing in Kenya: T-Shirts, Posters",
    description: "Campaign T-shirts, caps, posters, flyers, banners, stickers and wristbands for aspirants, parties and causes, printed in bulk and delivered to any county.",
    intro: [
      "Campaigns run on volume and deadlines. ProPrint prints campaign T-shirts, caps, posters, flyers, banners, car stickers and wristbands in bulk, with the same quality and pricing for every candidate, party or cause.",
      "Send the artwork and quantities per item. Unit prices fall as quantities rise, and we deliver to your campaign office in any county.",
    ],
    includes: [
      "Campaign T-shirts and caps in bulk",
      "Posters and flyers",
      "Roll-up banners, outdoor banners and backdrops",
      "Car stickers and reflective stickers",
      "Wristbands, button badges and flags",
    ],
    products: ["branded-t-shirt", "branded-caps", "posters-printing", "flyers-printing", "banner-printing", "roll-up-banner-printing", "car-stickers-printing-in-kenya", "branded-wristbands", "pp-id-13-round-button-badge-bh008", "custom-flag-printing"],
    faqs: [
      { q: "Do prices drop for bulk campaign orders?", a: "Yes. T-shirts, caps, flyers and posters are priced by run, so the unit price falls as the quantity rises. Large orders get a written quote." },
      { q: "Can you deliver to different wards or counties?", a: "Yes. We can split one order across several delivery points anywhere in Kenya." },
      { q: "How fast can you print campaign T-shirts?", a: "Standard production is about 3 business days after proof approval. Tell us the event date and we confirm what is possible." },
    ],
  },
  {
    slug: "church-printing",
    services: ["bulk-printing", "web-design"],
    nav: "Church printing",
    h1: "Church printing and branding",
    seoTitle: "Church Printing in Kenya: Banners, T-Shirts, Programmes",
    description: "Conference banners and backdrops, Easter and service programmes, youth camp T-shirts, ministry team polos and church calendars, delivered across Kenya.",
    intro: [
      "Churches print all year: weekly bulletins, conference and crusade banners, Easter and Christmas programmes, youth camp T-shirts and ministry team uniforms. ProPrint covers all of it, with consistent branding for every ministry.",
      "Send the event, dates and quantities, and we quote the full set. Programmes and T-shirts can be delivered straight to the venue or campsite.",
    ],
    includes: [
      "Conference and crusade banners, backdrops and roll-ups",
      "Service, Easter and wedding programmes",
      "Youth camp and ministry team T-shirts and polos",
      "Church calendars and diaries",
      "Certificates for baptism, dedication and graduation",
    ],
    products: ["roll-up-banner-printing", "adjustable-backdrop-banner-printing", "booklet-magazines-printing", "branded-t-shirt", "branded-caps", "certificates-printing", "wedding-cards-printing", "branded-2027-diary"],
    faqs: [
      { q: "Can you print programmes for a single service?", a: "Yes. Programmes are priced per copy, so you order exactly the number you need." },
      { q: "Do you print funeral programmes?", a: "Yes, with fast turnaround. Send the photos and text and we design and print them." },
      { q: "Can you deliver to a campsite or conference venue?", a: "Yes. We deliver to any address in Kenya, including camps and conference centres outside towns." },
    ],
  },
  {
    slug: "ngo-visibility-materials",
    services: ["bulk-printing", "scanning", "web-design"],
    nav: "NGO visibility materials",
    h1: "NGO visibility and IEC materials",
    seoTitle: "NGO Visibility Materials and IEC Printing in Kenya",
    description: "Programme T-shirts, caps, reflector vests, roll-ups, IEC posters and leaflets, training manuals and certificates for NGOs, delivered to field sites in all 47 counties.",
    intro: [
      "Programmes need visibility materials that follow donor branding rules and reach field sites on time. ProPrint prints IEC posters and leaflets, training manuals, certificates, roll-ups and branded T-shirts, caps and reflector vests, and delivers to county project sites as well as head office.",
      "Send the specification or the RFQ. We quote in writing, follow your branding guidelines and issue invoices for your finance team.",
    ],
    includes: [
      "IEC posters, leaflets and brochures",
      "Training manuals and booklets",
      "Branded T-shirts, caps and reflector vests",
      "Roll-up banners, backdrops and table cloths",
      "Certificates and name tags for workshops",
      "Branded bags and notebooks for participants",
    ],
    products: ["posters-printing", "brochure-printing", "booklet-magazines-printing", "branded-t-shirt", "branded-caps", "reflector-jackets-printing", "roll-up-banner-printing", "certificates-printing", "nametags", "pp-bg-08-canvas-tote-cb006"],
    faqs: [
      { q: "Can you deliver to field sites?", a: "Yes. We deliver to all 47 counties and can split one order across several project sites." },
      { q: "Do you respond to RFQs and supplier prequalification?", a: "Yes. Send the RFQ or prequalification documents and we respond with a written quotation and the company documents you need." },
      { q: "Can you follow our donor branding guidelines?", a: "Yes. Send the guidelines with the artwork and we check logos, colours and placement before printing." },
    ],
  },
  {
    slug: "calendars-and-diaries",
    nav: "2027 calendars and diaries",
    h1: "2027 calendars and branded diaries",
    seoTitle: "2027 Calendar and Branded Diary Printing in Kenya",
    description: "Branded 2027 diaries, journals, wall and desk calendars for companies, Saccos, schools and churches. Order early, printed in Nairobi and delivered countrywide.",
    intro: [
      "Calendars and diaries put your brand on desks and walls for a whole year. ProPrint prints branded 2027 diaries, journals and planners, A3 wall calendars and A5 desk calendars, with your logo, photos and contacts on every page.",
      "Order by mid-December so they reach clients and staff before the new year. Send your logo and photos, or ask us to design the set.",
    ],
    includes: [
      "Branded 2027 diaries with your logo",
      "Journals and planners",
      "A3 wall calendars and A5 desk calendars",
      "Design of calendar pages with your photos",
      "Gift packing with a branded pen or bag",
    ],
    products: ["branded-2027-diary", "branded-journals-and-planners", "2026-calendar-printing", "notebook-printing", "kitenge-notebooks", "branded-pens"],
    faqs: [
      { q: "When should we order 2027 calendars and diaries?", a: "By mid-December to have them before the new year. January orders are still possible, but early orders get the best choice of diary covers." },
      { q: "Can you put our photos on the calendar?", a: "Yes. Send 12 photos, or one per month, and we lay out the calendar for approval." },
      { q: "Is there a minimum order?", a: "Wall and desk calendars start from 50 copies. Diaries and journals can be ordered from one piece." },
    ],
  },
];

export function solutionBySlug(slug: string) {
  return solutions.find((solution) => solution.slug === slug);
}
