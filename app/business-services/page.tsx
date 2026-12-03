import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { services } from "@/lib/printshop/services";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Business Services in Nairobi: Websites, Bulk Printing, Scanning",
  description: "Website design, bulk document printing, scanning and graphic design from ProPrint in Nairobi, with clear prices and fast turnaround.",
  alternates: { canonical: "/business-services" },
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/business-services" }])} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / Services</nav>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">Business services</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">Everything an office needs beyond the print shelf, with the price shown before you commit.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {services.map((service) => (
          <li key={service.href}>
            <Link href={service.href} className="group flex h-full flex-col rounded-3xl border border-neutral-200 p-6 hover:border-[#ff0030]">
              <h2 className="text-xl font-black group-hover:text-[#ff0030]">{service.title}</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{service.line}</p>
              <span className="mt-4 text-xs font-black uppercase tracking-widest text-[#ff0030]">See prices →</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
