import { serviceOgImage } from "@/components/og/serviceOg";

export const alt = "ProPrint web design in Nairobi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return serviceOgImage("web-design", "A website that gets you customers");
}
