import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { getFirestoreDatabase } from "./firebase-admin";
import { toFirestoreData } from "./firestore-value";
import type { QuoteSpec } from "./printshop/pricing";
import { QUOTE_VALID_DAYS } from "./printshop/negotiation";

export type QuoteLine = { lineId: string; slug: string; title: string; quantity: number; totalKes: number; summary: string; spec: QuoteSpec };

export type Quote = {
  /** Unguessable id used in the quote's link, so a quote number alone never exposes a customer. */
  id: string;
  number: string;
  createdAt: string;
  validUntil: string;
  source: "quote" | "offer";
  customer: { organisation: string; name: string; email: string; phone: string; kraPin?: string };
  lines: QuoteLine[];
  subtotalKes: number;
  discountKes: number;
  extras: string[];
  totalKes: number;
  notes?: string;
  status: "open" | "ordered";
};


const DATA_DIR = path.join(process.cwd(), "data");
const QUOTES_FILE = path.join(DATA_DIR, "quotes.json");

async function readFileStore(): Promise<Quote[]> {
  try {
    return JSON.parse(await fs.readFile(QUOTES_FILE, "utf-8")) as Quote[];
  } catch {
    return [];
  }
}

function quoteNumber(now: Date) {
  const stamp = now.toISOString().slice(2, 10).replace(/-/g, "");
  const tail = crypto.randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
  return `PP-Q-${stamp}-${tail}`;
}

export async function saveQuote(input: Omit<Quote, "id" | "number" | "createdAt" | "validUntil" | "status">, holdHours?: number): Promise<Quote | null> {
  const now = new Date();
  const valid = new Date(now.getTime() + (holdHours ? holdHours * 3_600_000 : QUOTE_VALID_DAYS * 86_400_000));
  const quote: Quote = { ...input, id: crypto.randomUUID(), number: quoteNumber(now), createdAt: now.toISOString(), validUntil: valid.toISOString(), status: "open" };
  const db = getFirestoreDatabase();
  if (db) {
    await db.collection("quotes").doc(quote.id).set(toFirestoreData(quote));
    return quote;
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const quotes = await readFileStore();
    quotes.unshift(quote);
    await fs.writeFile(QUOTES_FILE, JSON.stringify(quotes, null, 2), "utf-8");
    return quote;
  } catch (err) {
    console.warn("[quotes] Persistence skipped:", (err as Error).message);
    return null;
  }
}

export async function getQuote(id: string): Promise<Quote | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const db = getFirestoreDatabase();
  if (db) {
    const snapshot = await db.collection("quotes").doc(id).get();
    return snapshot.exists ? (snapshot.data() as Quote) : null;
  }
  return (await readFileStore()).find((quote) => quote.id === id) ?? null;
}

export async function markQuoteOrdered(id: string) {
  const db = getFirestoreDatabase();
  if (db) {
    await db.collection("quotes").doc(id).update({ status: "ordered" });
    return;
  }
  const quotes = await readFileStore();
  const quote = quotes.find((item) => item.id === id);
  if (!quote) return;
  quote.status = "ordered";
  await fs.writeFile(QUOTES_FILE, JSON.stringify(quotes, null, 2), "utf-8").catch(() => undefined);
}

export function quoteExpired(quote: Pick<Quote, "validUntil">, now = new Date()) {
  return new Date(quote.validUntil).getTime() < now.getTime();
}

export async function listQuotes(limit = 300): Promise<Quote[]> {
  const db = getFirestoreDatabase();
  if (db) {
    const snapshot = await db.collection("quotes").orderBy("createdAt", "desc").limit(limit).get();
    return snapshot.docs.map((doc) => doc.data() as Quote);
  }
  return (await readFileStore()).slice(0, limit);
}

/** Quotes a signed-in customer made, matched on the email they gave. */
export async function listQuotesForEmail(email: string): Promise<Quote[]> {
  const target = email.trim().toLowerCase();
  if (!target) return [];
  const db = getFirestoreDatabase();
  if (db) {
    const snapshot = await db.collection("quotes").where("customer.email", "==", email.trim()).limit(50).get();
    return snapshot.docs.map((doc) => doc.data() as Quote).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return (await readFileStore()).filter((quote) => quote.customer.email.toLowerCase() === target);
}
