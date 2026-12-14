import { NextResponse } from "next/server";
import { z } from "zod";
import { saveLead } from "@/lib/leads";
import { sendNotification } from "@/lib/email";
import { normalizePhone } from "@/lib/phone";
import { productBySlug } from "@/lib/printshop/catalog";
import { formatKes, shelfPriceLabel } from "@/lib/printshop/pricing";

const line = z.object({ title: z.string().trim().min(1).max(160), quantity: z.number().int().min(1).max(100000), totalKes: z.number().int().min(0).max(100_000_000) });

const schema = z.object({
  kind: z.enum(["product", "cart"]),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(9).max(20).transform(normalizePhone).pipe(z.string().regex(/^254\d{9}$/)),
  slug: z.string().trim().max(120).optional(),
  details: z.string().trim().max(600).optional(),
  lines: z.array(line).max(40).optional(),
  website: z.string().max(200).optional(),
});

function escapeHtml(input: string) {
  return input.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

/**
 * "Send me the price on WhatsApp" from a product page, and "Save my cart" from the cart.
 * Both are buyers who are interested but not ready to pay; they land in admin leads so
 * someone can follow up on WhatsApp the same day.
 */
export async function POST(req: Request) {
  try {
    const raw = await req.json();
    if (JSON.stringify(raw).length > 20_000) return NextResponse.json({ success: false, error: "Too large" }, { status: 413 });
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Check your name and phone number" }, { status: 400 });
    const data = parsed.data;
    if (data.website) return NextResponse.json({ success: true });

    if (data.kind === "product") {
      const product = data.slug ? productBySlug(data.slug) : undefined;
      if (!product) return NextResponse.json({ success: false, error: "Unknown product" }, { status: 400 });
      const label = shelfPriceLabel(product);
      await saveLead("Price Request", {
        name: data.name,
        phone: data.phone,
        product: product.title,
        productSlug: product.slug,
        shelfPrice: `${label.price} ${label.detail}`,
        message: data.details || "",
      });
      await sendNotification({
        subject: `[ProPrint] Price request · ${product.title}`,
        html: `<p><strong>${escapeHtml(data.name)}</strong> (+${data.phone}) wants the price of <strong>${escapeHtml(product.title)}</strong> on WhatsApp.</p><p>Shelf price: ${escapeHtml(`${label.price} ${label.detail}`)}</p>${data.details ? `<p>${escapeHtml(data.details)}</p>` : ""}<p><a href="https://wa.me/${data.phone}">Reply on WhatsApp</a></p>`,
      });
      return NextResponse.json({ success: true });
    }

    const lines = data.lines ?? [];
    if (!lines.length) return NextResponse.json({ success: false, error: "Your cart is empty" }, { status: 400 });
    const totalKes = lines.reduce((sum, item) => sum + item.totalKes, 0);
    const items = lines.map((item) => `${item.title} × ${item.quantity}`).join("; ");
    await saveLead("Saved Cart", { name: data.name, phone: data.phone, items, totalKes, message: data.details || "" });
    await sendNotification({
      subject: `[ProPrint] Saved cart · ${data.name} · ${formatKes(totalKes)}`,
      html: `<p><strong>${escapeHtml(data.name)}</strong> (+${data.phone}) saved a cart worth <strong>${formatKes(totalKes)}</strong> and wants it on WhatsApp.</p><ul>${lines.map((item) => `<li>${escapeHtml(item.title)} × ${item.quantity}: ${formatKes(item.totalKes)}</li>`).join("")}</ul>${data.details ? `<p>${escapeHtml(data.details)}</p>` : ""}<p><a href="https://wa.me/${data.phone}">Follow up on WhatsApp</a></p>`,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[price-request] Error:", err);
    return NextResponse.json({ success: false, error: "That did not go through. Please try again." }, { status: 500 });
  }
}
