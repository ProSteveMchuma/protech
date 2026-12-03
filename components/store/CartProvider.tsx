"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { productBySlug } from "@/lib/printshop/catalog";
import { publishedRunQuantities, quoteProduct, stepRunQuantity, type QuoteSpec } from "@/lib/printshop/pricing";

export type CartLine = {
  lineId: string;
  slug: string;
  title: string;
  quantity: number;
  unitKes: number;
  totalKes: number;
  summary: string;
  spec?: QuoteSpec;
};

type CartValue = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "lineId">) => void;
  remove: (lineId: string) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  nudge: (lineId: string, direction: 1 | -1) => void;
  clear: () => void;
  replace: (lines: Omit<CartLine, "lineId">[]) => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
};

const emptyCart: CartLine[] = [];
const CartContext = createContext<CartValue | null>(null);
const STORAGE_KEY = "proprint-cart";
const CHANGE_EVENT = "proprint-cart-change";

function parseCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((line) => line && typeof line.lineId === "string" && typeof line.unitKes === "number" && line.unitKes > 0 && line.quantity > 0).map((line) => ({
      ...line,
      totalKes: typeof line.totalKes === "number" && line.totalKes > 0 ? line.totalKes : line.unitKes * line.quantity,
    }));
  } catch {
    return [];
  }
}

let cachedRaw: string | null = null;
let cachedLines: CartLine[] = [];

function readCart() {
  if (typeof window === "undefined") return cachedLines;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  cachedLines = parseCart(raw);
  return cachedLines;
}

function writeCart(lines: CartLine[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function requote(line: CartLine, quantity: number): CartLine {
  const qty = Math.max(1, Math.min(20000, Math.round(quantity)));
  const product = productBySlug(line.slug);
  if (product && line.spec) {
    const quoted = quoteProduct(product, { ...line.spec, quantity: qty });
    if (quoted) {
      return {
        ...line,
        quantity: quoted.quantity,
        unitKes: quoted.unitKes,
        totalKes: quoted.totalKes,
        summary: quoted.summary,
        spec: { ...line.spec, quantity: quoted.quantity, turnaround: quoted.job.turnaround },
      };
    }
  }
  return { ...line, quantity: qty, totalKes: line.unitKes * qty };
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const lines = useSyncExternalStore(subscribe, readCart, () => emptyCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const value = useMemo<CartValue>(() => {
    return {
      lines,
      ready: true,
      count: lines.length,
      subtotal: lines.reduce((sum, line) => sum + line.totalKes, 0),
      add: (line) => writeCart([{ ...line, lineId: crypto.randomUUID() }, ...readCart()]),
      remove: (lineId) => writeCart(readCart().filter((line) => line.lineId !== lineId)),
      setQuantity: (lineId, quantity) => {
        writeCart(readCart().map((line) => requote(line, Math.max(1, Math.min(20000, Math.round(quantity))))));
      },
      nudge: (lineId, direction) => {
        writeCart(readCart().map((line) => {
          if (line.lineId !== lineId) return line;
          const runs = publishedRunQuantities(line.slug, line.spec?.group);
          const quantity = runs ? stepRunQuantity(runs, line.quantity, direction) : line.quantity + direction;
          return requote(line, quantity);
        }));
      },
      clear: () => writeCart([]),
      replace: (lines) => writeCart(lines.map((line) => ({ ...line, lineId: crypto.randomUUID() }))),
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      toggleDrawer: () => setDrawerOpen((open) => !open),
    };
  }, [lines, drawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
