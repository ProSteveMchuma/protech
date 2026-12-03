import { serviceOgImage } from "@/components/og/serviceOg";

export const alt = "ProPrint scanning in Nairobi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return serviceOgImage("scanning", "Find any file in 3 seconds, not 3 hours.");
}
