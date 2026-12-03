import { NextResponse } from "next/server";
import { z } from "zod";
import { lineSchema, priceLines } from "@/lib/printshop/price-lines";
import { extrasFor, OFFER_HOLD_HOURS, priceAllowed } from "@/lib/printshop/negotiation";
import { saveQuote } from "@/lib/quotes";
import { saveLead } from "@/lib/leads";
import { sendNotification } from "@/lib/email";

const quoteSchema = z.object({
  organisation: z.string().trim().min(2).max(160),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().regex(/^254\d{9}$/),
  kraPin: z.string().trim().toUpperCase().regex(/^[A-Z]\d{9}[A-Z]$/).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional(),
  agreedKes: z.number().int().positive().optional(),
  offers: z.array(z.number().int().nonnegative()).max(10).optional(),
  website: z.string().max(200).optional(),
  lines: z.array(lineSchema).min(1).max(30),
});

function escapeHtml(input: string) {
  return input.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    if (JSON.stringify(raw).length > 40_000) return NextResponse.json({ success: false, error: "Too large" }, { status: 413 });
    const parsed = quoteSchema.safeParse(raw);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Check the details and try again" }, { status: 400 });
    const data = parsed.data;
    if (data.website) return NextResponse.json({ success: true, id: "received" });

    const priced = priceLines(data.lines);
    if ("error" in priced) return NextResponse.json({ success: false, error: priced.error }, { status: 400 });
    const subtotalKes = priced.subtotalKes;
    const agreed = data.agreedKes;
    if (agreed !== undefined && !priceAllowed(subtotalKes, agreed)) {
      return NextResponse.json({ success: false, error: "That price is no longer available. Make the offer again." }, { status: 400 });
    }
    const totalKes = agreed ?? subtotalKes;
    const extras = agreed !== undefined ? extrasFor(subtotalKes, agreed) : [];

    const quote = await saveQuote(
      {
        source: agreed !== undefined ? "offer" : "quote",
        customer: { organisation: data.organisation, name: data.name, email: data.email, phone: data.phone, kraPin: data.kraPin || undefined },
        lines: priced.lines.map((line) => ({ lineId: line.lineId ?? crypto.randomUUID(), slug: line.slug, title: line.title, quantity: line.quantity, totalKes: line.totalKes, summary: line.summary, spec: line.spec })),
        subtotalKes,
        discountKes: subtotalKes - totalKes,
        extras,
        totalKes,
        notes: data.notes || undefined,
      },
      agreed !== undefined ? OFFER_HOLD_HOURS : undefined,
    );
    if (!quote) return NextResponse.json({ success: false, error: "The quote did not save. Try again or message us on WhatsApp." }, { status: 500 });

    await saveLead("quote", {
      quoteNumber: quote.number,
      organisation: data.organisation,
      name: data.name,
      email: data.email,
      phone: data.phone,
      items: quote.lines.map((line) => `${line.title} × ${line.quantity}`).join("; "),
      subtotalKes,
      discountKes: quote.discountKes,
      totalKes,
      offers: data.offers?.join(" → "),
      link: `https://www.proinnovationtech.co.ke/quote/${quote.id}`,
    }).catch(() => null);

    const link = `https://www.proinnovationtech.co.ke/quote/${quote.id}`;
    const deal = quote.discountKes > 0 ? ` (negotiated from KES ${subtotalKes.toLocaleString("en-KE")}, offers: ${escapeHtml(data.offers?.join(" → ") || "n/a")})` : "";
    await sendNotification({
      subject: `[ProPrint] Quote ${quote.number} · ${data.organisation}`,
      replyTo: data.email,
      html: `<p>${escapeHtml(data.name)} at <strong>${escapeHtml(data.organisation)}</strong> created quote <strong>${quote.number}</strong> for KES ${totalKes.toLocaleString("en-KE")}${deal}.</p><p>${escapeHtml(data.phone)} · ${escapeHtml(data.email)}</p><p>${quote.lines.map((line) => `${escapeHtml(line.title)} × ${line.quantity}`).join("<br>")}</p><p>${link}</p><p>Follow up on WhatsApp in 3 days if there is no order.</p>`,
    });
    await sendNotification({
      to: data.email,
      subject: `[ProPrint] Your quotation ${quote.number}`,
      html: `<p>Hello ${escapeHtml(data.name)},</p><p>Your quotation <strong>${quote.number}</strong> for KES ${totalKes.toLocaleString("en-KE")} is ready. Open it, print it or save it as a PDF here:</p><p>${link}</p><p>When you are ready, use "Order this quote" on that page to check out.</p><p>ProPrint by Pro Innovation &amp; Technologies</p>`,
    });

    return NextResponse.json({ success: true, id: quote.id, number: quote.number });
  } catch (err) {
    console.error("[quotes] Error:", err);
    return NextResponse.json({ success: false, error: "The quote did not save" }, { status: 500 });
  }
}
