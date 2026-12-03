import { serviceOgImage } from "@/components/og/serviceOg";

export const alt = "ProPrint bulk printing in Nairobi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return serviceOgImage("bulk-printing", "Drop in a PDF. See the price. Done.");
}
