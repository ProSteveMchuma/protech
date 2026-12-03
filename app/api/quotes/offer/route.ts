import { NextResponse } from "next/server";
import { z } from "zod";
import { lineSchema, priceLines } from "@/lib/printshop/price-lines";
import { negotiate, OFFER_MAX_ROUNDS } from "@/lib/printshop/negotiation";

const offerSchema = z.object({
  lines: z.array(lineSchema).min(1).max(30),
  offerKes: z.number().int().nonnegative().max(100_000_000),
  round: z.number().int().min(1).max(OFFER_MAX_ROUNDS),
});

// Stateless: the subtotal is recalculated on every round, so the browser cannot shift the floor.
export async function POST(req: Request) {
  try {
    const raw = await req.json();
    if (JSON.stringify(raw).length > 40_000) return NextResponse.json({ success: false, error: "Too large" }, { status: 413 });
    const parsed = offerSchema.safeParse(raw);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Enter your offer in whole shillings" }, { status: 400 });
    const priced = priceLines(parsed.data.lines);
    if ("error" in priced) return NextResponse.json({ success: false, error: priced.error }, { status: 400 });
    const reply = negotiate(priced.subtotalKes, parsed.data.offerKes, parsed.data.round);
    return NextResponse.json({ success: true, subtotalKes: priced.subtotalKes, ...reply });
  } catch (err) {
    console.error("[quotes/offer] Error:", err);
    return NextResponse.json({ success: false, error: "The offer did not go through" }, { status: 500 });
  }
}
