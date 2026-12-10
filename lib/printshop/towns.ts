import { FREE_DELIVERY_FROM_KES, formatKes, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES } from "./pricing.ts";

// One landing page per major town. Competitors only list towns as plain text, so a page per
// town is how the shop can rank for searches like "printing in Mombasa" or "branding Kisumu".
export type Town = {
  slug: string;
  name: string;
  county: string;
  // Who orders there, in one sentence, so each page says something specific about the town.
  local: string;
  // Product slugs shown first on the page, picked for that town's typical buyers.
  featured: string[];
};

const core = ["business-cards-printing", "roll-up-banner-printing", "branded-t-shirt", "flyers-printing"];

export const towns: Town[] = [
  {
    slug: "nairobi",
    name: "Nairobi",
    county: "Nairobi",
    local: "We print in Nairobi and deliver across the city, from Westlands, the CBD and Upper Hill to Eastlands, Thika Road and Karen.",
    featured: [...core, "letterheads-printing", "pp-mg-06-classic-white-mug", "nametags", "vinyl-sticker-printing"],
  },
  {
    slug: "mombasa",
    name: "Mombasa",
    county: "Mombasa",
    local: "Hotels, schools, Saccos and shops in Nyali, Bamburi, Kizingo and the CBD order menus, banners, uniforms and event branding from us.",
    featured: [...core, "branded-caps", "pp-bg-08-canvas-tote-cb006", "certificates-printing", "media-wall-banner"],
  },
  {
    slug: "kisumu",
    name: "Kisumu",
    county: "Kisumu",
    local: "Schools, hospitals, churches and businesses around Kisumu and the lake region order printing and branded wear for terms, events and campaigns.",
    featured: [...core, "certificates-printing", "branded-caps", "receipt-books-printing", "nametags"],
  },
  {
    slug: "nakuru",
    name: "Nakuru",
    county: "Nakuru",
    local: "We deliver to Nakuru town, Naivasha and Gilgil, including conference venues, boarding schools and farmers' co-operatives.",
    featured: [...core, "adjustable-backdrop-banner-printing", "nametags", "branded-hoodies", "booklet-magazines-printing"],
  },
  {
    slug: "eldoret",
    name: "Eldoret",
    county: "Uasin Gishu",
    local: "Eldoret schools, Saccos, athletics clubs and businesses order kits, certificates and event banners from us.",
    featured: [...core, "branded-hoodies", "branded-caps", "certificates-printing", "booklet-magazines-printing"],
  },
  {
    slug: "thika",
    name: "Thika",
    county: "Kiambu",
    local: "Businesses, factories and schools in Thika, Ruiru and Juja get printing and staff branding with a short drive's delivery.",
    featured: [...core, "receipt-books-printing", "letterheads-printing", "car-stickers-printing-in-kenya", "branded-caps"],
  },
  {
    slug: "machakos",
    name: "Machakos",
    county: "Machakos",
    local: "Pro Innovation & Technologies started in Machakos in 2018, and we still print for county offices, universities and businesses there.",
    featured: [...core, "certificates-printing", "booklet-magazines-printing", "branded-2027-diary", "nametags"],
  },
  {
    slug: "nyeri",
    name: "Nyeri",
    county: "Nyeri",
    local: "Saccos, co-operatives, schools and businesses in Nyeri, Karatina and Nanyuki order AGM materials, uniforms and banners from us.",
    featured: [...core, "booklet-magazines-printing", "nametags", "branded-caps", "receipt-books-printing"],
  },
  {
    slug: "meru",
    name: "Meru",
    county: "Meru",
    local: "Meru schools, Saccos, hospitals and farmers' co-operatives order printing, branded wear and AGM kits from us.",
    featured: [...core, "branded-caps", "certificates-printing", "booklet-magazines-printing", "nametags"],
  },
  {
    slug: "kisii",
    name: "Kisii",
    county: "Kisii",
    local: "Schools, churches and businesses in Kisii and Nyamira order banners, certificates and branded T-shirts delivered to them.",
    featured: [...core, "certificates-printing", "branded-caps", "receipt-books-printing", "letterheads-printing"],
  },
];

export function townBySlug(slug: string) {
  return towns.find((town) => town.slug === slug);
}

export function townDeliveryLine(town: Pick<Town, "slug">) {
  const fee = town.slug === "nairobi" ? NAIROBI_DELIVERY_KES : OUTSIDE_NAIROBI_DELIVERY_KES;
  return `${formatKes(fee)}, free on orders over ${formatKes(FREE_DELIVERY_FROM_KES)}`;
}

export function townFaqs(town: Town) {
  return [
    {
      q: `Do you deliver printing to ${town.name}?`,
      a: `Yes. Delivery to ${town.name} costs ${townDeliveryLine(town)}. Standard delivery takes 2 to 3 business days after production.`,
    },
    {
      q: "How long does printing take?",
      a: "Standard production is 3 business days after you approve the proof. Express is 2 business days on most products.",
    },
    {
      q: "How do I pay?",
      a: "Pay by M-Pesa Paybill, then paste the transaction code at checkout. We confirm the payment before printing.",
    },
    {
      q: `Can schools, Saccos and companies in ${town.name} order in bulk?`,
      a: "Yes. Unit prices fall as quantity rises, and we can quote AGM kits, school term orders and campaign materials as one order with an invoice.",
    },
  ];
}
