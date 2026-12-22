import type { ShopGroupSlug } from "./catalog";
import { giftBySlug } from "./gifts.ts";
import { merchBySlug } from "./merch.ts";

// Photos live in Cloud Storage; next.config.ts rewrites /media/* to the bucket so pages and
// shared links use the shop's own domain.
export const MEDIA_ORIGIN = "https://www.proinnovationtech.co.ke";

function productPhoto(file: string) {
  return `/media/products/v3/${file}`;
}

export function absoluteImage(path: string) {
  return path.startsWith("http") ? path : `${MEDIA_ORIGIN}${path}`;
}

export const groupImage: Record<ShopGroupSlug, string> = {
  "business-cards": productPhoto("business-cards.jpg"),
  "flyers-posters": productPhoto("flyers.jpg"),
  banners: productPhoto("rollup.jpg"),
  events: productPhoto("teardrop.jpg"),
  apparel: productPhoto("tshirt.jpg"),
  "mugs-promo": productPhoto("cap.jpg"),
  "stickers-signage": productPhoto("stickers.jpg"),
  stationery: productPhoto("letterhead.jpg"),
  "packaging-photo": productPhoto("kraft-bag.jpg"),
  "corporate-gifts": "/images/gifts/pp-gs-04.jpg",
  merchandise: "/images/merch/kn-12-1.jpg",
};

const photoBySlug: Record<string, string> = {
  "business-cards-printing": "business-cards.jpg",
  "spot-uv-business-cards": "spot-uv-cards.jpg",
  "bookmarks-printing": "bookmarks.jpg",
  "postcards-printing": "postcards.jpg",
  "gift-voucher-printing": "voucher.jpg",
  "flyers-printing": "flyers.jpg",
  "brochure-printing": "brochure.jpg",
  "posters-printing": "poster.jpg",
  "architectural-blueprints": "blueprint.jpg",
  "x-banner-printing": "x-banner.jpg",
  "roll-up-banner-printing": "rollup.jpg",
  "banner-printing": "banner.jpg",
  "wheel-cover-printing": "wheel-cover.jpg",
  "door-frame-banner-printing": "door-banner.jpg",
  "tear-drop-banner-printing": "teardrop.jpg",
  "adjustable-backdrop-banner-printing": "backdrop.jpg",
  "telescopic-banners-printing": "telescopic.jpg",
  "popup-banner-printing": "popup.jpg",
  "s-banner-printing": "s-banner.jpg",
  "l-banner-stand": "l-banner.jpg",
  "table-rollup-printing": "table-rollup.jpg",
  "media-wall-banner": "media-wall.jpg",
  "brochure-stand": "brochure-stand.jpg",
  "2027-calendar-printing": "calendar.jpg",
  "custom-flag-printing": "flag.jpg",
  nametags: "nametag.jpg",
  "umbrella-printing": "umbrella.jpg",
  "kitenge-notebooks": "kitenge-notebook.jpg",
  "selfie-frames": "selfie-frame.jpg",
  "tent-cards-printing": "tent-card.jpg",
  "table-cloth-printing": "tablecloth.jpg",
  "branded-wristbands": "wristband.jpg",
  "button-badges-printing": "badge.jpg",
  "branded-t-shirt": "tshirt.jpg",
  "round-neck-plain-t-shirt": "plain-tshirt.jpg",
  "reflector-jackets-printing": "reflector.jpg",
  "branded-jerseys-for-clubs": "jersey.jpg",
  "branded-hoodies": "hoodie.jpg",
  "branded-aprons": "apron.jpg",
  "branded-enamel-mugs": "enamel-mug.jpg",
  "branded-drawstring-bags": "drawstring.jpg",
  "branded-mugs": "mug.jpg",
  "notebook-printing": "notebook.jpg",
  "mouse-pads-printing": "mousepad.jpg",
  "branded-pens": "pen.jpg",
  "branded-keyholders": "keyholder.jpg",
  "branded-tote-bags": "tote.jpg",
  "branded-long-mousepad": "long-mousepad.jpg",
  "branded-caps": "cap.jpg",
  "car-magnets-printing": "car-magnet.jpg",
  "skin-feel-thermal-flask-printing": "flask.jpg",
  "thermal-travel-mugs": "travel-mug.jpg",
  "branded-water-bottles": "bottle.jpg",
  "vinyl-sticker-printing": "stickers.jpg",
  "reflective-sticker-printing": "reflective-sticker.jpg",
  "adhesive-label-stickers-printing": "labels.jpg",
  "floor-stickers-printing": "floor-sticker.jpg",
  "car-stickers-printing-in-kenya": "car-sticker.jpg",
  "rigid-sign-boards-printing": "sign.jpg",
  "3d-signs": "sign-3d.jpg",
  "door-plates": "door-plate.jpg",
  "envelopes-printing": "envelope.jpg",
  "new-baby-cards": "baby-card.jpg",
  "certificates-printing": "certificate.jpg",
  "menu-printing": "menu.jpg",
  "booklet-magazines-printing": "booklet.jpg",
  "letterheads-printing": "letterhead.jpg",
  "receipt-books-printing": "receipt-book.jpg",
  "wedding-cards-printing": "wedding-card.jpg",
  "spiral-binding-services": "spiral.jpg",
  "funeral-programs-printing": "funeral.jpg",
  "presentation-folders-printing": "folder.jpg",
  "book-printing": "book.jpg",
  "branded-2027-diary": "diary.jpg",
  "branded-journals-and-planners": "journal.jpg",
  "mounted-photos-printing": "mounted-photo.jpg",
  "photo-framing": "frame.jpg",
  "branded-jute-bags": "jute.jpg",
  "graphic-design-service": "design.jpg",
  "canvas-printing": "canvas.jpg",
  "packaging-boxes": "box.jpg",
  "document-printing": "documents.jpg",
  "branded-kraft-bags": "kraft-bag.jpg",
  "photo-printing-services": "photo-print.jpg",
};

export function productImage(product: { slug: string; group: ShopGroupSlug }) {
  // Gift photos ship with the site in /public until they are uploaded to the bucket.
  const gift = giftBySlug(product.slug);
  if (gift) return gift.image;
  const item = merchBySlug(product.slug);
  if (item) return item.images[0];
  const file = photoBySlug[product.slug];
  return file ? productPhoto(file) : groupImage[product.group];
}
