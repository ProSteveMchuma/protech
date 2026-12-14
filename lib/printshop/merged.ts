// Generic shop products that duplicated a corporate-gift item. The gift version is the one we
// sell: exact model, photo with the logo on it, and a price built from its real cost. Old URLs
// redirect (next.config.ts) and old slugs in carts or links still resolve (catalog.productBySlug).
// Plain literals only: next.config.ts imports this file.
export const mergedSlugs: Record<string, string> = {
  "branded-mugs": "pp-mg-06-classic-white-mug",
  "branded-enamel-mugs": "pp-mg-07-enamel-mug-500-ml",
  "thermal-travel-mugs": "pp-dw-02-thermal-mug-650-ml-with-straw",
  "skin-feel-thermal-flask-printing": "pp-dw-14-thermal-flask-005-500-ml",
  "branded-water-bottles": "pp-dw-16-metal-water-bottle-002-800-ml",
  "branded-tote-bags": "pp-bg-08-canvas-tote-cb006",
  "branded-jute-bags": "pp-bg-06-jute-bag-a4",
  "branded-keyholders": "pp-kh-01-metal-and-leather-keyholder",
  "button-badges-printing": "pp-id-13-round-button-badge-bh008",
  "umbrella-printing": "pp-ot-03-golf-umbrella-001",
};

/** Retired with no single replacement product; their URLs redirect to a page instead. */
export const retiredSlugs: Record<string, string> = {
  "document-printing": "/bulk-printing",
};

/** Products whose URL changed; the old slug still resolves and redirects. */
export const renamedSlugs: Record<string, string> = {
  "2026-calendar-printing": "2027-calendar-printing",
};
