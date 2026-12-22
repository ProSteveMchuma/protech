import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { counties } from "@/lib/printshop/content";
import { FREE_DELIVERY_FROM_KES, formatKes, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES } from "@/lib/printshop/pricing";
import { towns } from "@/lib/printshop/towns";
import { breadcrumbJsonLd, shareImage } from "@/lib/seo";

const description = `Printing and branding delivered to all 47 counties: ${formatKes(NAIROBI_DELIVERY_KES)} in Nairobi, ${formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} elsewhere, free over ${formatKes(FREE_DELIVERY_FROM_KES)}. Order online and pay by M-Pesa.`;

export const metadata: Metadata = {
  title: "Printing Delivered Across Kenya",
  description,
  alternates: { canonical: "/printing" },
  openGraph: { title: "Printing Delivered Across Kenya | ProPrint", description, url: "/printing", images: [shareImage] },
};

export default function PrintingAcrossKenyaPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Printing across Kenya", path: "/printing" }])} />
      <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Printing delivered across Kenya</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
        We print in Nairobi and deliver to all 47 counties. Delivery is {formatKes(NAIROBI_DELIVERY_KES)} inside Nairobi and {formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} to every other county, and free on orders over {formatKes(FREE_DELIVERY_FROM_KES)}. Choose your town for local delivery details and the products people there order most.
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {towns.map((town) => (
          <li key={town.slug}>
            <Link href={`/printing/${town.slug}`} className="flex min-h-16 flex-col justify-center rounded-2xl border border-neutral-100 bg-[#fff8f8] px-5 py-4 hover:border-red-200 hover:bg-white">
              <span className="text-sm font-black tracking-tight text-neutral-950">{town.name}</span>
              <span className="text-[11px] font-medium text-neutral-500">{town.county} County</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="mt-12 max-w-3xl" aria-labelledby="all-counties">
        <h2 id="all-counties" className="font-display text-2xl font-medium">All 47 counties</h2>
        <p className="mt-3 leading-7 text-neutral-600">{counties.join(", ")}.</p>
      </section>
    </div>
  );
}
