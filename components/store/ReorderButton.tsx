"use client";

import { useRouter } from "next/navigation";
import { useCart, type CartLine } from "./CartProvider";

/** Puts a past order back in the cart. Checkout prices it again from today's price list. */
export function ReorderButton({ lines }: { lines: Omit<CartLine, "lineId">[] }) {
  const cart = useCart();
  const router = useRouter();
  return (
    <button type="button" onClick={() => { cart.replace(lines); router.push("/cart"); }} className="inline-flex h-10 items-center rounded-xl bg-[#ff0030] px-3 text-xs font-bold text-white">
      Order again
    </button>
  );
}
