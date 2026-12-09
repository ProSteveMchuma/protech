import { NextResponse } from "next/server";
import { z } from "zod";
import { saveLead } from "@/lib/leads";
import { sendNotification } from "@/lib/email";
import { normalizePhone } from "@/lib/phone";
import { tenderDocuments, tenderServices } from "@/lib/printshop/tenders";

const serviceKeys = tenderServices.map((service) => service.key) as [string, ...string[]];

const tenderSchema = z.object({
  organisation: z.string().trim().min(2).max(160),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(9).max(20).transform(normalizePhone).pipe(z.string().regex(/^254\d{9}$/)),
  tenderRef: z.string().trim().max(200).optional(),
  closingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  services: z.array(z.enum(serviceKeys)).min(1).max(4),
  documentsReady: z.array(z.number().int().min(0).max(tenderDocuments.length - 1)).max(tenderDocuments.length).optional(),
  notes: z.string().trim().max(2000).optional(),
  website: z.string().max(200).optional(),
});

function escapeHtml(input: string) {
  return input.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    if (JSON.stringify(raw).length > 20_000) return NextResponse.json({ success: false, error: "Too large" }, { status: 413 });
    const parsed = tenderSchema.safeParse(raw);
    if (!parsed.success) return NextResponse.json({ success: false, error: "Check the details and try again" }, { status: 400 });
    const data = parsed.data;
    if (data.website) return NextResponse.json({ success: true });

    const services = tenderServices.filter((service) => data.services.includes(service.key)).map((service) => service.title);
    const ready = new Set(data.documentsReady ?? []);
    const missing = tenderDocuments.filter((_, index) => !ready.has(index));

    await saveLead("Tender Quote Request", {
      organisation: data.organisation,
      name: data.name,
      email: data.email,
      phone: data.phone,
      tenderRef: data.tenderRef || "not given",
      closingDate: data.closingDate || "not given",
      services: services.join("; "),
      documentsMissing: missing.join("; ") || "none",
      notes: data.notes,
    }).catch(() => null);

    await sendNotification({
      subject: `[ProPrint] Tender quote request · ${data.organisation}`,
      replyTo: data.email,
      html: `<p><strong>${escapeHtml(data.organisation)}</strong> (${escapeHtml(data.name)}, +${data.phone}, ${escapeHtml(data.email)}) wants help with a tender.</p>
<p>Tender: ${escapeHtml(data.tenderRef || "not given")}<br>Closing: ${escapeHtml(data.closingDate || "not given")}</p>
<p>Services: ${escapeHtml(services.join(", "))}</p>
<p>Documents still missing (${missing.length} of ${tenderDocuments.length}): ${escapeHtml(missing.join("; ") || "none")}</p>
${data.notes ? `<p>${escapeHtml(data.notes)}</p>` : ""}<p>Reply with a fixed quote the same working day.</p>`,
    });
    await sendNotification({
      to: data.email,
      subject: "[ProPrint] We received your tender request",
      html: `<p>Hello ${escapeHtml(data.name)},</p><p>Thank you. We have your request for ${escapeHtml(data.organisation)}${data.tenderRef ? ` on tender ${escapeHtml(data.tenderRef)}` : ""}. We will send a fixed quote and the list of documents we need, usually the same working day.</p><p>To move faster, reply to this email with the tender document attached.</p><p>ProPrint by Pro Innovation &amp; Technologies</p>`,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[tenders] Error:", err);
    return NextResponse.json({ success: false, error: "The request did not go through" }, { status: 500 });
  }
}
