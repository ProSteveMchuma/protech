import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { solutions } from "@/lib/printshop/solutions";
import { breadcrumbJsonLd, shareImage } from "@/lib/seo";

const description = "Printing and branding for Saccos, schools, churches, NGOs, campaigns and companies: AGM kits, house T-shirts, corporate gifts, IEC materials and 2027 calendars.";

export const metadata: Metadata = {
  title: "Printing Solutions for Organisations in Kenya",
  description,
  alternates: { canonical: "/solutions" },
  openGraph: { title: "Printing and Branding Solutions | ProPrint", description, url: "/solutions", images: [shareImage] },
};

export default function SolutionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Solutions", path: "/solutions" }])} />
      <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Printing and branding by organisation</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
        Every organisation orders a different mix. Pick yours to see the products it usually needs, with prices, and the questions buyers ask us most.
      </p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {solutions.map((solution) => (
          <li key={solution.slug}>
            <Link href={`/solutions/${solution.slug}`} className="flex h-full flex-col rounded-2xl border border-neutral-100 bg-[#fff8f8] p-5 hover:border-red-200 hover:bg-white">
              <span className="text-base font-black tracking-tight text-neutral-950">{solution.h1}</span>
              <span className="mt-2 text-sm leading-6 text-neutral-600">{solution.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
