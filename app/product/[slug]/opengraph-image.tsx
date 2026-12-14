import { ImageResponse } from "next/og";
import { productBySlug } from "@/lib/printshop/catalog";
import { absoluteImage, productImage } from "@/lib/printshop/images";
import { shelfPriceLabel } from "@/lib/printshop/pricing";

export const alt = "ProPrint product";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Most product links are shared on WhatsApp, where this card is the whole advert:
// photo, name, price and the brand, readable at thumbnail size.
async function photoDataUrl(url: string) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    const type = response.headers.get("content-type") ?? "image/jpeg";
    if (!type.startsWith("image/") || type.includes("webp")) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    return `data:${type};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = productBySlug(slug);
  const title = product?.title ?? "ProPrint";
  const label = product ? shelfPriceLabel(product) : null;
  const photo = product ? await photoDataUrl(absoluteImage(productImage(product))) : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff" }}>
        <div style={{ width: 600, height: 630, display: "flex", alignItems: "center", justifyContent: "center", background: "#f6f4f1" }}>
          {photo ? (
            <img src={photo} alt="" width={600} height={630} style={{ width: 600, height: 630, objectFit: product?.group === "corporate-gifts" ? "contain" : "cover" }} />
          ) : (
            <span style={{ fontSize: 120, fontWeight: 800, color: "#ff0030" }}>P</span>
          )}
        </div>
        <div style={{ width: 600, height: 630, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 56, borderTop: "16px solid #ff0030" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 52, height: 52, borderRadius: 13, background: "#ff0030", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 32, fontWeight: 800 }}>P</div>
            <span style={{ fontSize: 30, fontWeight: 800, color: "#111" }}>ProPrint</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: title.length > 40 ? 40 : 52, fontWeight: 800, lineHeight: 1.1, color: "#111" }}>{title}</span>
            {label && <span style={{ marginTop: 24, fontSize: 46, fontWeight: 800, color: "#ff0030" }}>{label.price}</span>}
            {label && <span style={{ marginTop: 4, fontSize: 24, color: "#6b7280" }}>{label.detail}</span>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 22, color: "#374151" }}>
            <span>Printed in Nairobi · Delivered across Kenya</span>
            <span style={{ marginTop: 6, color: "#6b7280" }}>Pay by M-Pesa · proinnovationtech.co.ke</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
