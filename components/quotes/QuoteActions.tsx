"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CartLine } from "@/components/store/CartProvider";
import { useCart } from "@/components/store/CartProvider";

/** localStorage key that tells checkout which quote the cart came from. */
export const QUOTE_KEY = "proprint-quote";

export type StoredQuote = { id: string; number: string; discountKes: number; validUntil: string; lines: { slug: string; quantity: number }[] };

export function QuoteActions({ quoteId, number, discountKes, validUntil, expired, ordered, lines, whatsapp }: { quoteId: string; number: string; discountKes: number; validUntil: string; expired: boolean; ordered: boolean; lines: Omit<CartLine, "lineId">[]; whatsapp: string }) {
  const cart = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  function orderQuote() {
    setBusy(true);
    cart.replace(lines);
    try {
      const stored: StoredQuote = { id: quoteId, number, discountKes, validUntil, lines: lines.map((line) => ({ slug: line.slug, quantity: line.quantity })) };
      localStorage.setItem(QUOTE_KEY, JSON.stringify(stored));
    } catch {
      // Private browsing: checkout still works at list price, so the quote is only advisory.
    }
    router.push("/order");
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 print:hidden">
      {expired ? (
        <p className="w-full rounded-lg bg-[#fff5f6] px-4 py-3 text-sm text-neutral-800">This quote has expired. <Link href="/cart" className="font-bold text-[#ff0030] underline">Build a fresh one from your cart</Link>.</p>
      ) : ordered ? (
        <p className="w-full rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">This quote has been ordered. Thank you.</p>
      ) : (
        <button type="button" onClick={orderQuote} disabled={busy} className="h-12 w-full rounded-full bg-[#ff0030] px-6 text-sm font-bold text-white disabled:opacity-60 sm:w-auto">
          {busy ? "Opening checkout…" : "Order this quote"}
        </button>
      )}
      <button type="button" onClick={() => window.print()} className="h-12 flex-1 rounded-full border border-neutral-300 bg-white px-6 text-sm font-bold sm:flex-none">Save PDF</button>
      <a href={whatsapp} className="flex h-12 flex-1 items-center justify-center rounded-full border border-neutral-300 bg-white px-6 text-sm font-bold sm:flex-none">WhatsApp us</a>
    </div>
  );
}
