// Merchandise sold through ProPrint for partner brands. Prices are the brand's own retail prices.
// Each item has several photos, so product pages show a gallery for these.

export type MerchKind = "T-shirts" | "Hoodies" | "Sweatshirts & tracksuits" | "Plain hoodies to brand" | "Your own merch";

export type Merch = {
  code: string;
  brand: string;
  kind: MerchKind;
  name: string;
  description: string;
  priceKes: number;
  colours: string;
  images: string[];
};

export const merchKinds: MerchKind[] = ["T-shirts", "Hoodies", "Sweatshirts & tracksuits", "Plain hoodies to brand", "Your own merch"];
export const MERCH_SIZES = ["S", "M", "L", "XL", "XXL"];

export const merch: Merch[] = [
  { code: "KN-01", brand: "Kamba Nation", kind: "T-shirts", name: "Kamba Nation Counties Edition T-shirt", description: "Kamba Nation tee in the Counties Edition print.", priceKes: 1200, colours: "White", images: ["/images/merch/kn-01-1.jpg", "/images/merch/kn-01-2.jpg", "/images/merch/kn-01-3.jpg"] },
  { code: "KN-06", brand: "Kamba Nation", kind: "T-shirts", name: "Kamba Nation T-shirt, What's Your Name Edition", description: "The \"What's your name\" print on a range of tee colours.", priceKes: 1200, colours: "", images: ["/images/merch/kn-06-1.jpg", "/images/merch/kn-06-2.jpg", "/images/merch/kn-06-3.jpg", "/images/merch/kn-06-4.jpg", "/images/merch/kn-06-5.jpg", "/images/merch/kn-06-6.jpg", "/images/merch/kn-06-7.jpg", "/images/merch/kn-06-8.jpg"] },
  { code: "KN-07", brand: "Kamba Nation", kind: "T-shirts", name: "Kamba Nation Graphic T-shirt", description: "White tees in nine Kamba Nation prints, from Unlimited to Vibe of the Tribe.", priceKes: 1200, colours: "White", images: ["/images/merch/kn-07-1.jpg", "/images/merch/kn-07-2.jpg", "/images/merch/kn-07-3.jpg", "/images/merch/kn-07-4.jpg", "/images/merch/kn-07-5.jpg", "/images/merch/kn-07-6.jpg", "/images/merch/kn-07-7.jpg", "/images/merch/kn-07-8.jpg", "/images/merch/kn-07-9.jpg"] },
  { code: "KN-10", brand: "Kamba Nation", kind: "T-shirts", name: "Kamba Nation T-shirt, Tribe Prints", description: "Kamba Nation prints on white, black, peach and colour tees.", priceKes: 1200, colours: "", images: ["/images/merch/kn-10-1.jpg", "/images/merch/kn-10-2.jpg", "/images/merch/kn-10-3.jpg", "/images/merch/kn-10-4.jpg", "/images/merch/kn-10-5.jpg", "/images/merch/kn-10-6.jpg", "/images/merch/kn-10-7.jpg", "/images/merch/kn-10-8.jpg", "/images/merch/kn-10-9.jpg"] },
  { code: "KN-04", brand: "Kamba Nation", kind: "Hoodies", name: "Kamba Nation Embroidered Hoodie", description: "Black heavy-fabric hoodie with the Kamba Nation mark.", priceKes: 2500, colours: "Black", images: ["/images/merch/kn-04-1.jpg"] },
  { code: "KN-09", brand: "Kamba Nation", kind: "Hoodies", name: "Kamba Nation Kanairo Skyview Hoodie", description: "The Nairobi skyline print on a heavy-fabric hoodie.", priceKes: 2500, colours: "", images: ["/images/merch/kn-09-1.jpg", "/images/merch/kn-09-2.jpg"] },
  { code: "KN-11", brand: "Kamba Nation", kind: "Hoodies", name: "Kamba Nation Hoodie, Black Prints", description: "Heavy black hoodie in six Kamba Nation prints.", priceKes: 2500, colours: "Black", images: ["/images/merch/kn-11-1.jpg", "/images/merch/kn-11-2.jpg", "/images/merch/kn-11-3.jpg", "/images/merch/kn-11-4.jpg", "/images/merch/kn-11-5.jpg", "/images/merch/kn-11-6.jpg"] },
  { code: "KN-12", brand: "Kamba Nation", kind: "Hoodies", name: "Kamba Nation Hoodie, White Prints", description: "Heavy white hoodie in Kamba Nation prints, including the Machakos, Makueni and Kitui county names.", priceKes: 2500, colours: "White", images: ["/images/merch/kn-12-1.jpg", "/images/merch/kn-12-2.jpg", "/images/merch/kn-12-3.jpg", "/images/merch/kn-12-4.jpg", "/images/merch/kn-12-5.jpg", "/images/merch/kn-12-6.jpg", "/images/merch/kn-12-7.jpg", "/images/merch/kn-12-8.jpg", "/images/merch/kn-12-9.jpg", "/images/merch/kn-12-10.jpg"] },
  { code: "KN-03", brand: "Kamba Nation", kind: "Sweatshirts & tracksuits", name: "Kamba Nation Sweatshirt", description: "Heavy-quality Kamba Nation sweatshirt.", priceKes: 2000, colours: "", images: ["/images/merch/kn-03-1.jpg"] },
  { code: "KN-05", brand: "Kamba Nation", kind: "Sweatshirts & tracksuits", name: "Kamba Nation Tracksuit", description: "Hoodie and joggers set, classy and comfy.", priceKes: 5000, colours: "", images: ["/images/merch/kn-05-1.jpg", "/images/merch/kn-05-2.jpg", "/images/merch/kn-05-3.jpg"] },
  { code: "KN-14", brand: "Kamba Nation", kind: "Plain hoodies to brand", name: "Plain Hoodie, Light Colours", description: "Heavy-fabric plain hoodie, ready for your print or logo.", priceKes: 2500, colours: "White, Ash grey, Orange, Yellow, Light blue, Pink, Baby pink, Stone, Beige, Apple green", images: ["/images/merch/kn-14-1.jpg", "/images/merch/kn-14-2.jpg", "/images/merch/kn-14-3.jpg", "/images/merch/kn-14-4.jpg", "/images/merch/kn-14-5.jpg", "/images/merch/kn-14-6.jpg", "/images/merch/kn-14-7.jpg", "/images/merch/kn-14-8.jpg", "/images/merch/kn-14-9.jpg", "/images/merch/kn-14-10.jpg"] },
  { code: "KN-15", brand: "Kamba Nation", kind: "Plain hoodies to brand", name: "Plain Hoodie, Dark Colours", description: "Heavy-fabric plain hoodie, ready for your print or logo.", priceKes: 2500, colours: "Black, Dark grey, Steel grey, Olive, Maroon, Navy, Prussian blue, Brown, Cherry red, Teal", images: ["/images/merch/kn-15-1.jpg", "/images/merch/kn-15-2.jpg", "/images/merch/kn-15-3.jpg", "/images/merch/kn-15-4.jpg", "/images/merch/kn-15-5.jpg", "/images/merch/kn-15-6.jpg", "/images/merch/kn-15-7.jpg", "/images/merch/kn-15-8.jpg", "/images/merch/kn-15-9.jpg", "/images/merch/kn-15-10.jpg"] },
  { code: "KN-08", brand: "Kamba Nation", kind: "Your own merch", name: "Personalised Hoodie Branding", description: "Your logo, name or design printed on a heavy-fabric hoodie. Photos show hoodies made for other clients.", priceKes: 2500, colours: "", images: ["/images/merch/kn-08-1.jpg", "/images/merch/kn-08-2.jpg", "/images/merch/kn-08-3.jpg", "/images/merch/kn-08-4.jpg", "/images/merch/kn-08-5.jpg", "/images/merch/kn-08-6.jpg", "/images/merch/kn-08-7.jpg", "/images/merch/kn-08-8.jpg"] },
  { code: "KN-13", brand: "Kamba Nation", kind: "Your own merch", name: "Personalised Brand Merch", description: "Be your own brand: a pattern or mark made for you and put on your merch, like the Ranne Bella range shown.", priceKes: 5000, colours: "", images: ["/images/merch/kn-13-1.jpg", "/images/merch/kn-13-2.jpg", "/images/merch/kn-13-3.jpg", "/images/merch/kn-13-4.jpg"] },
];

export function merchSlug(item: Pick<Merch, "code" | "name">) {
  return `${item.code.toLowerCase()}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

export function merchBySlug(slug: string) {
  return merch.find((item) => merchSlug(item) === slug);
}

export function merchColours(item: Merch) {
  return item.colours.split(",").map((value) => value.trim()).filter(Boolean);
}

/** Price book entry: one price whatever the size or colour. */
export function merchPriceEntry(item: Merch) {
  const colours = merchColours(item);
  const variations = MERCH_SIZES.flatMap((size) =>
    colours.length > 1
      ? colours.map((colour) => ({ price: item.priceKes, attrs: { Size: size, Colour: colour } }))
      : [{ price: item.priceKes, attrs: { Size: size } }],
  );
  return { minQty: 1, maxQty: 500, step: 1, unitKes: item.priceKes, variations };
}
