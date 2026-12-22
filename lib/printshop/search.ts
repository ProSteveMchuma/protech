import { products, shopGroups, type CatalogProduct, type ShopGroupSlug } from "./catalog.ts";
import { gifts, giftSlug } from "./gifts.ts";
import { merch, merchSlug } from "./merch.ts";

const aliases: { pattern: RegExp; slug: string; hint?: string }[] = [
  { pattern: /\bpolo\b/, slug: "branded-t-shirt", hint: "Polo" },
  { pattern: /\bhoodies?\b/, slug: "branded-hoodies" },
  { pattern: /\baprons?\b/, slug: "branded-aprons" },
  { pattern: /\b(t-?shirts?|tees?)\b/, slug: "branded-t-shirt" },
  { pattern: /\bmugs?\b/, slug: "pp-mg-06-classic-white-mug" },
  { pattern: /\b(business cards?|calling cards?)\b/, slug: "business-cards-printing" },
  { pattern: /\bspot uv\b/, slug: "spot-uv-business-cards" },
  { pattern: /\broll-?ups?\b/, slug: "roll-up-banner-printing" },
  { pattern: /\bx-?banners?\b/, slug: "x-banner-printing" },
  { pattern: /\bletterheads?\b/, slug: "letterheads-printing" },
  { pattern: /\benvelopes?\b/, slug: "envelopes-printing" },
  { pattern: /\breceipts?\b/, slug: "receipt-books-printing" },
  { pattern: /\b(a[0-6])\b.*\bflyers?\b|\bflyers?\b.*\b(a[0-6])\b/, slug: "flyers-printing" },
  { pattern: /\bflyers?\b/, slug: "flyers-printing" },
  { pattern: /\bposters?\b/, slug: "posters-printing" },
  { pattern: /\bfloor stickers?\b/, slug: "floor-stickers-printing" },
  { pattern: /\blabels?\b/, slug: "adhesive-label-stickers-printing" },
  { pattern: /\bstickers?\b/, slug: "vinyl-sticker-printing" },
  { pattern: /\bbooks?\b/, slug: "book-printing" },
];

export function interpretSearch(query: string) {
  const cleaned = query.trim().toLowerCase();
  if (cleaned.length < 3) return null;
  const quantityMatch = cleaned.replace(/\ba[0-6]\b/g, " ").match(/(\d{1,5})\b/);
  const quantity = quantityMatch ? Number(quantityMatch[1]) : undefined;
  const alias = aliases.find((item) => item.pattern.test(cleaned));
  const sizeHint = cleaned.match(/\b(a[0-6])\b/i)?.[1]?.toUpperCase();
  const sideHint = /\bdouble\b/.test(cleaned) ? "double" : /\bsingle\b/.test(cleaned) ? "single" : undefined;
  if (alias && products.some((product) => product.slug === alias.slug)) {
    return { slug: alias.slug, quantity, hint: [alias.hint, sizeHint, sideHint].filter(Boolean).join(" ") };
  }

  const tokens = cleaned
    .replace(/\d+/g, " ")
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 2 && !["printing", "print", "kenya", "branded", "the", "for", "and", "custom"].includes(token));
  if (!tokens.length) return null;
  let best: { slug: string; score: number } | null = null;
  let second = 0;
  for (const product of products) {
    const title = product.title.toLowerCase();
    const score = tokens.reduce((sum, token) => sum + (title.includes(token) ? 2 : 0), 0);
    if (!best || score > best.score) {
      second = best?.score ?? 0;
      best = { slug: product.slug, score };
    } else if (score > second) second = score;
  }
  if (!best || best.score < 2 || best.score === second) return null;
  return { slug: best.slug, quantity, hint: [sizeHint, sideHint].filter(Boolean).join(" ") };
}

// ---------------------------------------------------------------------------------------------
// Ranked, typo-tolerant search used by the header autosuggest and the shop results page.
// Customers type what they call a thing ("thermos", "keychain", "powerbank"), often misspelt,
// often half-typed, so every query token is matched by exact word, prefix, synonym or near spelling.
// ---------------------------------------------------------------------------------------------


const groupKeywords: Record<ShopGroupSlug, string> = {
  "business-cards": "business cards calling cards visiting cards postcards bookmarks vouchers",
  "flyers-posters": "flyers leaflets brochures posters handouts",
  banners: "banners roll up pull up x banner backdrop media wall pvc vinyl large format",
  events: "events conference wedding campaign election name tags wristbands flags tent cards",
  apparel: "apparel clothing t shirts tshirts polo hoodies caps aprons jerseys reflector uniforms",
  "mugs-promo": "mugs promotional items giveaways bottles pens caps notebooks umbrellas",
  "stickers-signage": "stickers labels decals car branding vehicle signage signs door plates",
  stationery: "stationery letterheads receipt books envelopes certificates booklets diaries calendars menus",
  "packaging-photo": "packaging bags boxes photo prints canvas frames design documents",
  "corporate-gifts": "corporate gifts executive gift sets client gifts staff gifts giveaways swag",
  merchandise: "merch merchandise kamba nation hoodies hoodie tshirts t shirts tracksuit sweatshirt streetwear clothing",
};

// Each entry: words a customer might type -> words our catalogue uses.
const synonymGroups: string[][] = [
  ["flask", "thermos", "vacuum", "thermal", "tumbler", "stanley"],
  ["bottle", "water", "sipper", "sports"],
  ["mug", "cup", "mugs", "cups"],
  ["power", "powerbank", "charger", "battery"],
  ["pen", "biro", "ballpoint", "pens"],
  ["keyholder", "keychain", "keyring", "key"],
  ["lanyard", "neck", "strap", "tag", "badge", "id"],
  ["bag", "tote", "jute", "canvas", "juco", "shopping"],
  ["notebook", "notepad", "journal", "jotter", "planner"],
  ["diary", "diaries", "planner"],
  ["gift", "gifts", "present", "hamper", "swag", "giveaway", "corporate"],
  ["shirt", "tshirt", "tee", "polo", "top"],
  ["sticker", "label", "decal"],
  ["banner", "rollup", "pullup", "popup", "backdrop"],
  ["card", "cards", "businesscard"],
  ["flyer", "leaflet", "handout", "brochure"],
  ["umbrella", "brolly"],
  ["usb", "flash", "drive", "flashdisk"],
  ["desk", "organizer", "organiser", "stand", "holder"],
  ["earbuds", "earphones", "headphones"],
  ["website", "web", "site", "webdesign"],
  ["photocopy", "photocopie", "copy", "copie", "printout"],
  ["scan", "scanning", "digitise", "digitize", "digitisation"],
];

const stopWords = new Set(["the", "a", "an", "for", "and", "with", "of", "in", "to", "my", "our", "i", "need", "want", "buy", "kenya", "nairobi", "printing", "print", "printed", "branded", "branding", "custom", "customised", "customized", "logo", "price", "prices", "cost", "pcs", "pieces", "piece"]);

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/t-shirt/g, "tshirt")
    .replace(/power bank/g, "powerbank")
    .replace(/key ?(chain|ring|holder)/g, "key$1")
    .replace(/roll[- ]?up|pull[- ]?up/g, "rollup")
    .replace(/pop[- ]?up/g, "popup")
    .replace(/name ?tag/g, "nametag")
    .replace(/key (chain|ring|holder)/g, "key$1")
    // "a5notebook", "b5diary", "diary2027": paper sizes and years typed against a word
    .replace(/\b([ab][0-6])(?=[a-z]{3,})/g, "$1 ")
    .replace(/([a-z]{3,})(20\d\d)\b/g, "$1 $2");
}

function stem(token: string) {
  if (token.length > 4 && token.endsWith("ies")) return `${token.slice(0, -3)}y`;
  if (token.length > 4 && /(sses|shes|ches|xes)$/.test(token)) return token.slice(0, -2);
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) return token.slice(0, -1);
  return token;
}

function tokenize(text: string) {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stem);
}

function editDistance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      best = Math.min(best, row[j]);
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

const synonymIndex = new Map<string, Set<string>>();
for (const group of synonymGroups) {
  const stems = group.map(stem);
  for (const word of stems) {
    const set = synonymIndex.get(word) ?? new Set<string>();
    for (const other of stems) if (other !== word) set.add(other);
    synonymIndex.set(word, set);
  }
}

type Field = { tokens: string[]; weight: number; exact?: boolean; names?: boolean };
type Doc = { product: CatalogProduct; fields: Field[]; code?: string; vocabulary: Set<string> };

let docsCache: Doc[] | null = null;
let vocabularyCache: string[] | null = null;

function buildDocs(products: CatalogProduct[]) {
  const giftsBySlug = new Map(gifts.map((gift) => [giftSlug(gift), gift]));
  const merchBySlug = new Map(merch.map((item) => [merchSlug(item), item]));
  return products.map((product) => {
    const gift = giftsBySlug.get(product.slug);
    const item = merchBySlug.get(product.slug);
    const group = shopGroups.find((item) => item.slug === product.group);
    const fields: Field[] = [
      { tokens: tokenize(product.title), weight: 4, names: true },
      { tokens: tokenize(product.category), weight: 2, names: true },
      { tokens: tokenize(`${group?.label ?? ""} ${groupKeywords[product.group] ?? ""}`), weight: 1 },
    ];
    if (gift) fields.push({ tokens: tokenize(gift.colours), weight: 1.5 });
    if (item) fields.push({ tokens: tokenize(`${item.brand} ${item.colours}`), weight: 2 }, { tokens: tokenize(item.description), weight: 0.5 });
    const vocabulary = new Set(fields.flatMap((field) => field.tokens));
    return { product, fields, code: gift?.code.toLowerCase(), vocabulary };
  });
}

function tokenScore(token: string, doc: Doc, fields = doc.fields) {
  let best = 0;
  const synonyms = synonymIndex.get(token);
  for (const field of fields) {
    for (const word of field.tokens) {
      let match = 0;
      if (word === token) match = 1;
      else if (field.exact) continue;
      else if (token.length >= 2 && word.startsWith(token)) match = 0.85;
      else if (synonyms?.has(word)) match = 0.75;
      else if (token.length >= 4 && word.length >= 4) {
        const allowed = token.length >= 7 ? 2 : 1;
        const distance = editDistance(token, word, allowed);
        if (distance <= allowed) match = distance === 1 ? 0.6 : 0.45;
      }
      best = Math.max(best, match * field.weight);
    }
  }
  return best;
}

export type PriceIntent = { maxKes?: number; minKes?: number };

export function parsePriceIntent(query: string): PriceIntent {
  const text = normalize(query).replace(/,/g, "");
  const amount = (value: string, k?: string) => Number(value) * (k ? 1000 : 1);
  const under = text.match(/(?:under|below|less than|cheaper than|max|up to|within)\s*(?:kes|ksh|sh)?\s*(\d+)\s*(k)?/);
  const over = text.match(/(?:over|above|more than|from|min)\s*(?:kes|ksh|sh)?\s*(\d+)\s*(k)?/);
  const intent: PriceIntent = {};
  if (under) intent.maxKes = amount(under[1], under[2]);
  if (over) intent.minKes = amount(over[1], over[2]);
  if (/\b(cheap|cheapest|budget|affordable)\b/.test(text) && !intent.maxKes) intent.maxKes = 1000;
  return intent;
}

function queryTokens(query: string) {
  const text = normalize(query)
    .replace(/(?:under|below|less than|cheaper than|max|up to|within|over|above|more than|from|min)\s*(?:kes|ksh|sh)?\s*\d[\d,]*\s*k?/g, " ")
    .replace(/\b(cheap|cheapest|budget|affordable|kes|ksh)\b/g, " ");
  return fixSpacing(tokenize(text)).filter((token) => !stopWords.has(token) && !/^\d+$/.test(token));
}

// Every word the search knows: product names, categories, colours, section keywords, synonyms
// and site pages. Used to undo spacing mistakes in what people type.
let knownWords: Set<string> | null = null;
let productWords: Set<string> | null = null;
function known() {
  if (!knownWords) {
    productWords = new Set(buildDocs(products).flatMap((doc) => [...doc.vocabulary]));
    knownWords = new Set([
      ...productWords,
      ...synonymIndex.keys(),
      ...sitePages.flatMap((page) => tokenize(page.words)),
    ]);
    for (const word of stopWords) knownWords.delete(word);
  }
  return knownWords;
}
const isKnown = (word: string) => known().has(word) || known().has(stem(word));

/** Splits a run-together word into known words ("kambanation" -> "kamba nation"), or null. */
function splitCompound(word: string, depth = 0): string[] | null {
  if (depth > 2 || word.length < 5) return null;
  for (let cut = word.length - 2; cut >= 2; cut--) {
    const left = word.slice(0, cut);
    const right = word.slice(cut);
    if (!isKnown(left) || left.length < 3) continue;
    if (right.length >= 3 && isKnown(right)) return [stem(left), stem(right)];
    const rest = splitCompound(right, depth + 1);
    if (rest) return [stem(left), ...rest];
  }
  return null;
}

/**
 * People type "t shirt", "note book", "kambanation" or "giftset". Joins neighbours that make a
 * known word, and splits a run-together word into known words, so spacing never hides a product.
 */
export function fixSpacing(tokens: string[]) {
  const joined: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const next = tokens[i + 1];
    if (next) {
      const both = stem(tokens[i] + next);
      if (isKnown(both) && (!isKnown(tokens[i]) || !isKnown(next) || tokens[i].length < 3 || next.length < 3)) {
        joined.push(both);
        i++;
        continue;
      }
    }
    joined.push(tokens[i]);
  }
  // A word that names a product stays whole; anything else is split if it splits into known words.
  return joined.flatMap((token) => {
    known();
    if (productWords!.has(token) || productWords!.has(stem(token))) return [token];
    return splitCompound(token) ?? [token];
  });
}

/** Lets a product named "mousepad" match "mouse pad", and "mouse pad" match "mousepad". */
function withSpacingVariants(doc: Doc): Doc {
  // Kept apart from the real words and matched exactly, so "keyholder" does not fuzzy-match "penholder".
  const variants = doc.fields.map((field) => {
    const extra: string[] = [];
    for (let i = 0; i + 1 < field.tokens.length; i++) extra.push(stem(field.tokens[i] + field.tokens[i + 1]));
    for (const word of field.tokens) extra.push(...(splitCompound(word) ?? []));
    return { tokens: extra, weight: field.weight, exact: true, names: field.names };
  });
  return { ...doc, fields: [...doc.fields, ...variants] };
}

// Best sellers win ties, so "busines card" shows standard cards before Spot UV.
const bestSellers = new Set(["business-cards-printing", "flyers-printing", "roll-up-banner-printing", "branded-t-shirt", "pp-mg-06-classic-white-mug", "vinyl-sticker-printing", "letterheads-printing", "branded-2027-diary"]);

export type SearchHit = { product: CatalogProduct; score: number };
export type SearchResult = { hits: SearchHit[]; corrected: string | null; tokens: string[]; price: PriceIntent };

/**
 * Rank every product against a free-text query. All words must match something (title, category,
 * colours, synonyms or a near spelling); if nothing matches every word, the best partial matches
 * are returned with `corrected` set so the page can say what it searched for instead.
 */
export function searchProducts(query: string, products: CatalogProduct[], priceOf: (product: CatalogProduct) => number | null): SearchResult {
  if (!docsCache || docsCache.length !== products.length) {
    docsCache = buildDocs(products).map(withSpacingVariants);
    vocabularyCache = [...new Set(docsCache.flatMap((doc) => [...doc.vocabulary]))];
  }
  const docs = docsCache;
  const tokens = queryTokens(query);
  const price = parsePriceIntent(query);
  const inBudget = (product: CatalogProduct) => {
    if (price.maxKes === undefined && price.minKes === undefined) return true;
    const kes = priceOf(product);
    if (kes === null) return false;
    return (price.maxKes === undefined || kes <= price.maxKes) && (price.minKes === undefined || kes >= price.minKes);
  };

  if (!tokens.length) {
    const hits = docs.filter((doc) => inBudget(doc.product)).map((doc) => ({ product: doc.product, score: 0 }));
    if (price.maxKes !== undefined || price.minKes !== undefined) hits.sort((a, b) => (priceOf(a.product) ?? 0) - (priceOf(b.product) ?? 0));
    return { hits, corrected: null, tokens, price };
  }

  const raw = normalize(query).trim();
  const squashed = raw.replace(/[^a-z0-9]/g, "");
  // Item codes from the catalogue PDF ("PP-GS-04", "pp gs 4") go straight to that item.
  const code = raw.match(/\bpp[\s-]?([a-z]{2})[\s-]?(\d{1,2})\b/);
  if (code) {
    const wanted = `pp-${code[1]}-${code[2].padStart(2, "0")}`;
    const doc = docs.find((item) => item.code === wanted);
    if (doc) return { hits: [{ product: doc.product, score: 100 }], corrected: null, tokens, price };
  }
  const scored = docs
    .filter((doc) => inBudget(doc.product))
    .map((doc) => {
      const perToken = tokens.map((token) => (doc.code && doc.code.replace(/-/g, "").includes(token.replace(/-/g, "")) && token.length >= 3 ? 6 : tokenScore(token, doc)));
      const matched = perToken.filter((score) => score > 0).length;
      // At least one word has to hit the product's own name or category, not just its shop section.
      const named = tokens.some((token) => tokenScore(token, doc, doc.fields.filter((field) => field.names)) > 0) || perToken.some((score) => score >= 6);
      let score = perToken.reduce((sum, value) => sum + value, 0);
      // Whole phrase in the title beats scattered words.
      const title = normalize(doc.product.title);
      if (bestSellers.has(doc.product.slug)) score += 0.5;
      if (raw.length >= 3 && title.includes(raw)) score += title.startsWith(raw) ? 4 : 3;
      else if (squashed.length >= 5 && title.replace(/[^a-z0-9]/g, "").includes(squashed)) score += 3;
      return { product: doc.product, score, matched, named };
    });

  const all = scored.filter((item) => item.matched === tokens.length && item.score > 0 && item.named);
  if (all.length) {
    all.sort((a, b) => b.score - a.score || a.product.title.length - b.product.title.length);
    return { hits: all.map(({ product, score }) => ({ product, score })), corrected: suggestSpelling(tokens), tokens, price };
  }

  const partial = scored.filter((item) => item.matched > 0 && item.named).sort((a, b) => b.matched - a.matched || b.score - a.score);
  return { hits: partial.map(({ product, score }) => ({ product, score })), corrected: partial.length ? suggestSpelling(tokens) : null, tokens, price };
}

/** Closest catalogue words to what was typed, for a "Showing results for" line. */
export function suggestSpelling(tokens: string[]) {
  const vocabulary = vocabularyCache ?? [];
  const fixed = tokens.map((token) => {
    if (vocabulary.includes(token) || synonymIndex.has(token)) return token;
    let best = token;
    let bestDistance = token.length >= 6 ? 3 : 2;
    for (const word of vocabulary) {
      if (word.length < 3) continue;
      const distance = editDistance(token, word, bestDistance - 1);
      if (distance < bestDistance) {
        best = word;
        bestDistance = distance;
      }
    }
    return best;
  });
  const text = fixed.join(" ");
  return text === tokens.join(" ") ? null : text;
}

/** Categories whose name or keywords match the query, for quick links in the dropdown. */
export function matchCategories(query: string) {
  const tokens = queryTokens(query);
  if (!tokens.length) return [];
  return shopGroups.filter((group) => {
    const words = tokenize(`${group.label} ${groupKeywords[group.slug]}`);
    return tokens.some((token) => words.some((word) => word === token || (token.length >= 3 && word.startsWith(token)) || synonymIndex.get(token)?.has(word)));
  });
}

const sitePages: { href: string; label: string; words: string }[] = [
  { href: "/find", label: "Need finder: what should I print?", words: "help ideas recommend suggestion kit package starter launch opening new shop agm meeting event wedding school term not sure what need" },
  { href: "/prices", label: "Price list: every product and service", words: "price list prices cost how much rates charges pricelist" },
  { href: "/merchandise", label: "Kamba Nation merch", words: "merch merchandise kamba nation hoodies tshirts tracksuits sweatshirts clothing" },
  { href: "/corporate-gifts", label: "All corporate gifts", words: "corporate gifts gift sets executive client staff giveaways merchandise" },
  { href: "/diaries", label: "2027 diaries", words: "diary diaries 2027 a4 b5 a5 planner organiser" },
  { href: "/web-design", label: "Website design", words: "website websites web design site developer ecommerce online shop landing page domain hosting" },
  { href: "/bulk-printing", label: "Bulk printing: instant price", words: "bulk printing print photocopy photocopies copies document documents pdf exam papers report manual handouts" },
  { href: "/tenders", label: "Tender bid preparation", words: "tender tenders bid bids bidding proposal rfp rfq agpo procurement compliance kra cr12 tax compliance certificate" },
  { href: "/scanning", label: "Scanning and digitisation", words: "scan scanning scanner digitise digitize digitisation archive records files pdf" },
  { href: "/business-services", label: "Business services", words: "services service office" },
  { href: "/packages", label: "Business print packages", words: "package packages bundle starter kit startup" },
  { href: "/solutions", label: "Printing by organisation", words: "sacco school church ngo campaign agm organisation solutions" },
  { href: "/returns", label: "Returns and reprints", words: "return returns refund reprint defect damaged" },
  { href: "/print-on-demand", label: "How ordering works", words: "how order ordering delivery turnaround artwork upload payment mpesa" },
  { href: "/contact", label: "Contact us", words: "contact phone whatsapp email location address visit" },
];

export function matchPages(query: string) {
  const tokens = queryTokens(query);
  if (!tokens.length) return [];
  return sitePages.filter((page) => {
    const words = tokenize(page.words);
    return tokens.some((token) => words.some((word) => word === token || (token.length >= 3 && word.startsWith(token)) || synonymIndex.get(token)?.has(word)));
  });
}

