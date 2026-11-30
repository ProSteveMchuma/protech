import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppChrome } from "@/components/store/AppChrome";
import { ScrollProgress } from "@/components/ScrollProgress";
import { groupImage } from "@/lib/printshop/images";
import { JsonLd } from "@/components/JsonLd";
import { localBusinessJsonLd, SITE_URL, websiteJsonLd } from "@/lib/seo";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

const shopDescription = "Online printing and branding in Kenya: business cards, flyers, roll-up banners, branded T-shirts, corporate gifts and AGM kits. Ready in about 3 days, pay by M-Pesa, delivered to all 47 counties.";

const homeTitle = "Online Printing and Branding in Nairobi, Kenya | ProPrint";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: homeTitle, template: "%s | ProPrint" },
  description: shopDescription,
  applicationName: "ProPrint",
  openGraph: {
    type: "website",
    locale: "en_KE",
    url: "/",
    title: homeTitle,
    description: shopDescription,
    siteName: "ProPrint",
    images: [{ url: groupImage["business-cards"], alt: "Printed business cards from ProPrint" }],
  },
  twitter: { card: "summary_large_image", title: homeTitle, description: shopDescription, images: [groupImage["business-cards"]] },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-KE" className={`${sans.variable} ${fraunces.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-white font-sans text-neutral-950 antialiased">
        <JsonLd data={[localBusinessJsonLd, websiteJsonLd]} />
        <a href="#main-content" className="skip-link">Skip to content</a>
        <ScrollProgress />
        <AppChrome>
          <main id="main-content">{children}</main>
        </AppChrome>
      </body>
    </html>
  );
}
