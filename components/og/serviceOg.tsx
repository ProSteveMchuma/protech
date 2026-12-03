import { ImageResponse } from "next/og";
import { formatKes } from "@/lib/printshop/pricing";
import { serviceBySlug, type ServiceSlug } from "@/lib/printshop/services";

export const ogSize = { width: 1200, height: 630 };

/** Share card for a service page: what it is, the starting price and the brand, readable as a WhatsApp preview. */
export function serviceOgImage(slug: ServiceSlug, headline: string) {
  const service = serviceBySlug(slug);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", padding: 72, borderTop: "18px solid #ff0030" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#ff0030", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 40, fontWeight: 800 }}>P</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 34, fontWeight: 800, color: "#111" }}>ProPrint</span>
            <span style={{ fontSize: 20, color: "#6b7280", letterSpacing: 4 }}>NAIROBI</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 28, fontWeight: 700, color: "#ff0030", letterSpacing: 3, textTransform: "uppercase" }}>{service.title}</span>
          <span style={{ marginTop: 16, fontSize: 68, fontWeight: 800, lineHeight: 1.08, color: "#111", maxWidth: 1000 }}>{headline}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <span style={{ fontSize: 44, fontWeight: 800, color: "#1f2937", background: "#fff5f6", padding: "12px 24px", borderRadius: 16 }}>From {formatKes(service.fromKes)} {service.unit}</span>
          <span style={{ fontSize: 26, color: "#6b7280" }}>proinnovationtech.co.ke</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
