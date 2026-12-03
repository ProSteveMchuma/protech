import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { shippingFee } from "@/lib/printshop/pricing";
import { lineSchema, priceLines, sameLines } from "@/lib/printshop/price-lines";
import { priceAllowed } from "@/lib/printshop/negotiation";
import { getQuote, markQuoteOrdered, quoteExpired } from "@/lib/quotes";
import { savePrintOrder } from "@/lib/print-orders";
import { sendNotification } from "@/lib/email";

const orderSchema = z.object({
  email: z.string().trim().email().max(200),
  name: z.string().trim().min(2).max(120),
  phone: z.string().regex(/^254\d{9}$/),
  county: z.string().trim().min(2).max(80),
  address: z.string().trim().min(6).max(240),
  fulfillment: z.enum(["delivery", "pickup"]).default("delivery"),
  artwork: z.string().trim().max(400).optional(),
  notes: z.string().trim().max(2000).optional(),
  mpesaCode: z.string().trim().min(6).max(20),
  website: z.string().max(200).optional(),
  quoteId: z.string().uuid().optional(),
  lines: z.array(lineSchema).min(1).max(30),
});

function keepLineId(value: string | undefined) {
  return value && /^[a-zA-Z0-9-]{8,80}$/.test(value) ? value : crypto.randomUUID();
}

function escapeHtml(input: string) {
  return input.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    if (JSON.stringify(raw).length > 40_000) {
      return NextResponse.json({ success: false, error: "Submission is too large" }, { status: 413 });
    }
    const parsed = orderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Check the order details and try again" }, { status: 400 });
    }
    if (parsed.data.website) return NextResponse.json({ success: true, orderId: "received" });

    const priced = priceLines(parsed.data.lines);
    if ("error" in priced) return NextResponse.json({ success: false, error: priced.error }, { status: 400 });
    const lines = priced.lines.map((line) => ({
      lineId: keepLineId(line.lineId),
      slug: line.slug,
      title: line.title,
      quantity: line.quantity,
      totalKes: line.totalKes,
      summary: line.summary,
      spec: line.spec,
      job: line.job,
      fileState: "missing" as const,
    }));

    // A quote's agreed price only applies while it is valid and the cart still matches it.
    let discountKes = 0;
    let quoteNote = "";
    const quote = parsed.data.quoteId ? await getQuote(parsed.data.quoteId).catch(() => null) : null;
    if (quote && quote.status === "open" && !quoteExpired(quote) && quote.discountKes > 0 && sameLines(quote.lines, lines) && priceAllowed(priced.subtotalKes, priced.subtotalKes - quote.discountKes)) {
      discountKes = quote.discountKes;
      quoteNote = `Quote ${quote.number}: agreed discount KES ${discountKes.toLocaleString("en-KE")}${quote.extras.length ? `. Includes: ${quote.extras.join("; ")}` : ""}`;
    } else if (quote && !quoteExpired(quote) && sameLines(quote.lines, lines)) {
      quoteNote = `Quote ${quote.number}${quote.extras.length ? `. Includes: ${quote.extras.join("; ")}` : ""}`;
    }

    const shopUser = await import("@/lib/shop-session").then((mod) => mod.currentShopUser()).catch(() => null);
    const subtotalKes = priced.subtotalKes - discountKes;
    const deliveryKes = shippingFee(subtotalKes, parsed.data.county, parsed.data.fulfillment);
    const totalKes = subtotalKes + deliveryKes;
    const notes = [quoteNote, parsed.data.notes].filter(Boolean).join("\n\n") || undefined;
    const saved = await savePrintOrder({
      customer: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        county: parsed.data.county,
        address: parsed.data.address,
      },
      fulfillment: parsed.data.fulfillment,
      artwork: parsed.data.artwork,
      notes,
      mpesaCode: parsed.data.mpesaCode.toUpperCase(),
      lines,
      subtotalKes,
      deliveryKes,
      totalKes,
      userId: shopUser?.uid,
    });
    if (saved.duplicate) return NextResponse.json({ success: false, error: "That M-Pesa code is already on an order" }, { status: 409 });
    const order = saved.order;
    if (!order) return NextResponse.json({ success: false, error: "The order did not save" }, { status: 500 });
    if (quote && quoteNote) await markQuoteOrdered(quote.id).catch(() => undefined);

    const rows = lines
      .map((line) => `<tr><td style="padding:8px 0;">${escapeHtml(line.title)} × ${line.quantity}<br><span style="color:#64748b">${escapeHtml(line.summary)}</span></td><td style="padding:8px 0;text-align:right;">KES ${line.totalKes.toLocaleString("en-KE")}</td></tr>`)
      .join("");
    const handoff = parsed.data.fulfillment === "pickup" ? "Collection" : "Delivery";
    const html = `<p>Order <strong>${escapeHtml(order.id)}</strong> from ${escapeHtml(parsed.data.name)}.</p><p>${escapeHtml(parsed.data.phone)} · ${escapeHtml(parsed.data.email)}<br>${handoff}: ${escapeHtml(parsed.data.address)}, ${escapeHtml(parsed.data.county)}</p><table style="width:100%">${rows}</table>${quoteNote ? `<p>${escapeHtml(quoteNote)}</p>` : ""}<p>${handoff} KES ${deliveryKes.toLocaleString("en-KE")}<br><strong>Total KES ${totalKes.toLocaleString("en-KE")}</strong></p><p>M-Pesa ${escapeHtml(order.mpesaCode)}</p><p>Artwork: ${escapeHtml(parsed.data.artwork || "Not linked yet")}</p>`;
    await sendNotification({ subject: `[ProPrint] Order ${order.id.slice(0, 8)}`, html, replyTo: parsed.data.email });
    await sendNotification({
      to: parsed.data.email,
      subject: `[ProPrint] We received your print order`,
      html: `<p>Hello ${escapeHtml(parsed.data.name)},</p><p>We received your order and will confirm M-Pesa code <strong>${escapeHtml(order.mpesaCode)}</strong> before printing.</p><p>Total <strong>KES ${totalKes.toLocaleString("en-KE")}</strong>.</p><p>Track it here: https://www.proinnovationtech.co.ke/orders/${order.id}</p>`,
    });

    return NextResponse.json({ success: true, orderId: order.id, artworkToken: order.artworkToken, totalKes, deliveryKes, subtotalKes, discountKes });
  } catch (err) {
    console.error("[print-orders] Error:", err);
    return NextResponse.json({ success: false, error: "Failed to process the order" }, { status: 500 });
  }
}
