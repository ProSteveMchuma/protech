import { NextResponse } from "next/server";
import { z } from "zod";
import { loginBlocked, recordLoginFailure } from "@/lib/order-desk";
import { normalizePhone } from "@/lib/phone";
import { findOrderForTracking } from "@/lib/print-orders";

const trackSchema = z.object({
  mpesaCode: z.string().trim().regex(/^[A-Za-z0-9]{8,12}$/),
  phone: z.string().trim().min(9).max(20).transform(normalizePhone).pipe(z.string().regex(/^254\d{9}$/)),
});

// Both the M-Pesa code and the phone must match, and repeated misses are slowed down,
// so the form cannot be used to look up other people's orders.
export async function POST(req: Request) {
  const key = `track:${req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"}`;
  if (loginBlocked(key)) return NextResponse.json({ success: false, error: "Too many tries. Wait 15 minutes or message us on WhatsApp." }, { status: 429 });
  const parsed = trackSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, error: "Enter the M-Pesa code and the phone number you ordered with." }, { status: 400 });
  const order = await findOrderForTracking(parsed.data.mpesaCode, parsed.data.phone).catch(() => null);
  if (!order) {
    recordLoginFailure(key);
    return NextResponse.json({ success: false, error: "We could not find that order. Check the M-Pesa code and phone number." }, { status: 404 });
  }
  return NextResponse.json({ success: true, id: order.id });
}
