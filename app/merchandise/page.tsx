import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { MerchCard } from "@/components/store/MerchCard";
import { merch, merchKinds } from "@/lib/printshop/merch";
import { formatKes } from "@/lib/printshop/pricing";
import { breadcrumbJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const cheapest = Math.min(...merch.map((item) => item.priceKes));

export const metadata: Metadata = {
  title: "Kamba Nation Merch: T-Shirts, Hoodies and Tracksuits",
  description: `Kamba Nation T-shirts, hoodies, sweatshirts and tracksuits, plus plain and personalised hoodies, from ${formatKes(cheapest)}. Order online, pay by M-Pesa, delivered across Kenya.`,
  alternates: { canonical: "/merchandise" },
  openGraph: { title: "Merchandise | ProPrint", url: "/merchandise", images: [{ url: "/images/merch/kn-12-7.jpg", alt: "Kamba Nation hoodie" }] },
};

const slug = (kind: string) => kind.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function MerchandisePage() {
  const sections = merchKinds.map((kind) => ({ kind, items: merch.filter((item) => item.kind === kind) })).filter((section) => section.items.length);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Merchandise", path: "/merchandise" }])} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / Merchandise</nav>

      <section className="mt-4 grid items-center gap-6 overflow-hidden rounded-3xl bg-neutral-950 text-white md:grid-cols-[1.1fr_.9fr]">
        <div className="p-6 sm:p-10">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ff5a74]">Merchandise · Kamba Nation</p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Wear the tribe.</h1>
          <p className="mt-4 max-w-md leading-7 text-neutral-300">
            Kamba Nation T-shirts, hoodies and tracksuits on heavy fabric, plus plain hoodies ready for your own print. From {formatKes(cheapest)}, made to order and delivered across Kenya.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#hoodies" className="inline-flex h-12 items-center rounded-2xl bg-[#ff0030] px-6 text-sm font-black text-white">Shop hoodies</a>
            <a href="#your-own-merch" className="inline-flex h-12 items-center rounded-2xl border border-white/25 px-6 text-sm font-bold text-white">Make your own</a>
          </div>
        </div>
        <div className="grid h-full grid-cols-2 gap-1">
          {["/images/merch/kn-06-2.jpg", "/images/merch/kn-12-7.jpg", "/images/merch/kn-05-2.jpg", "/images/merch/kn-10-1.jpg"].map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" className="aspect-square size-full object-cover" />
          ))}
        </div>
      </section>

      <nav aria-label="Merchandise types" className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {sections.map((section) => (
          <a key={section.kind} href={`#${slug(section.kind)}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-neutral-200 px-4 text-sm font-bold text-neutral-700 hover:border-red-200 hover:text-[#ff0030]">
            {section.kind} <span className="ml-1.5 font-mono text-xs text-neutral-400">{section.items.length}</span>
          </a>
        ))}
      </nav>

      {sections.map((section) => (
        <section key={section.kind} id={slug(section.kind)} className="scroll-mt-24 pt-10">
          <h2 className="font-display text-2xl font-medium tracking-tight sm:text-3xl">{section.kind}</h2>
          {section.kind === "Your own merch" && <p className="mt-1 max-w-2xl text-sm text-neutral-600">Your logo, name or design on the same heavy fabric. The photos show hoodies made for other clients.</p>}
          {section.kind === "Plain hoodies to brand" && <p className="mt-1 max-w-2xl text-sm text-neutral-600">Twenty colours, ready for a print, embroidery or your team name.</p>}
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {section.items.map((item) => <li key={item.code}><MerchCard item={item} /></li>)}
          </ul>
        </section>
      ))}

      <section className="mt-14 flex flex-col gap-4 rounded-3xl bg-[#fff5f6] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="font-display text-2xl font-medium">Need merch for a group, club or event?</h2>
          <p className="mt-2 max-w-xl text-neutral-700">Send us your design, sizes and how many. We print and deliver anywhere in Kenya.</p>
        </div>
        <a href={whatsappHref("Hello ProPrint, I'd like merchandise for my group.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl bg-[#ff0030] px-6 text-sm font-black text-white">
          Ask on WhatsApp <ArrowRight className="size-4" />
        </a>
      </section>
    </div>
  );
}
