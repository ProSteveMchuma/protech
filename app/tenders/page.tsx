import type { Metadata } from "next";
import Link from "next/link";
import { ServiceNav } from "@/components/services/ServiceNav";
import { ServiceCtaBar } from "@/components/services/ServiceCtaBar";

import { JsonLd } from "@/components/JsonLd";
import { TenderPlanner } from "@/components/tenders/TenderPlanner";
import { RelatedServices } from "@/components/services/RelatedServices";
import { formatKes } from "@/lib/printshop/pricing";
import { printTiers } from "@/lib/printshop/services";
import { tenderDocuments, tenderServices } from "@/lib/printshop/tenders";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const description = "Tender bid preparation in Kenya: we prepare your bid documents, organise your compliance papers, find matching tenders and print, bind and deliver your bid before the closing date. Fixed quote per tender.";

export const metadata: Metadata = {
  title: "Tender Bid Preparation in Kenya | Bid Documents, Printing and Delivery",
  description,
  alternates: { canonical: "/tenders" },
  openGraph: { title: "Tender bid preparation | ProPrint", description, url: "/tenders" },
  keywords: ["tender preparation Kenya", "bid document preparation Nairobi", "tender documents Kenya", "AGPO tenders", "tender compliance documents", "tender printing and binding"],
};

const lowest = printTiers[printTiers.length - 1];

const faqs = [
  { q: "How much does tender preparation cost?", a: "It depends on the size of the tender and what you need from us. Send the tender document or its number and we reply with a fixed quote, usually the same working day. Printing and binding follow our published bulk printing prices." },
  { q: "How early should we contact you?", a: "Ten days before the closing date is comfortable. We can work faster, and the planner above shows what each day looks like for your deadline." },
  { q: "Do you guarantee we will win?", a: "No one honestly can. We make sure your bid is complete, compliant and well presented, which is where many bids are lost." },
  { q: "Can you get documents we do not have?", a: "We guide you through getting them, such as a tax compliance certificate or AGPO registration, and remind you before they expire. We never alter or create documents on your behalf." },
  { q: "Is our information kept confidential?", a: "Yes. Your bid, prices and company papers are used only for your tender, and we sign a confidentiality agreement on request." },
];

const why = [
  { stat: String(tenderDocuments.length), label: "common documents checked, plus every mandatory requirement" },
  { stat: "1", label: "team for writing, printing, binding and delivery" },
  { stat: "1", label: "fixed quote per tender, agreed before we start" },
];

export default function TendersPage() {
  const wa = whatsappHref();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-40 pt-10 sm:px-6 md:pb-10">
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/business-services" }, { name: "Tenders", path: "/tenders" }]),
          faqJsonLd(faqs),
          { "@context": "https://schema.org", "@type": "Service", name: "Tender bid preparation", serviceType: "Tender preparation", description, url: absoluteUrl("/tenders"), provider: { "@id": absoluteUrl("/#business") }, areaServed: { "@type": "Country", name: "Kenya" } },
        ]}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / <Link href="/business-services">Services</Link> / Tenders</nav>
      <div className="mt-4"><ServiceNav current="tenders" /></div>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">Tender bids for companies</p>
          <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-6xl">Complete, compliant and in the box before the deadline.</h1>
          <p className="mt-4 max-w-2xl leading-7 text-neutral-600">We prepare your bid documents, organise your compliance papers, find tenders worth bidding for, then print, bind and deliver the final bid. One team, one fixed quote per tender.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#plan" className="inline-flex h-12 items-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white">Plan my tender</a>
            <a href={whatsappHref("Hello ProPrint, I need help with a tender.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-2xl border border-neutral-300 px-6 text-xs font-black uppercase tracking-widest">WhatsApp us</a>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-3 rounded-3xl bg-neutral-950 p-5 text-white sm:p-6">
          {why.map((item) => (
            <div key={item.label}><dt className="sr-only">{item.label}</dt><dd><span className="block font-mono text-4xl font-bold tabular-nums text-[#ff6b84]">{item.stat}</span><span className="mt-1 block text-xs leading-5 text-neutral-300">{item.label}</span></dd></div>
          ))}
        </dl>
      </div>

      <section className="mt-14" aria-labelledby="services-heading">
        <h2 id="services-heading" className="font-display text-3xl font-medium tracking-tight">What we do</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tenderServices.map((service) => (
            <article key={service.key} className="flex flex-col rounded-3xl border border-neutral-200 p-6">
              <h3 className="text-lg font-black">{service.title}</h3>
              <p className="mt-1 text-sm leading-6 text-neutral-600">{service.line}</p>
              <ul className="mt-4 space-y-2 text-sm text-neutral-700">{service.points.map((point) => <li key={point} className="flex gap-2"><span className="text-[#ff0030]">●</span>{point}</li>)}</ul>
              {service.key === "print" && <Link href="/bulk-printing" className="mt-auto pt-4 text-xs font-black uppercase tracking-widest text-[#ff0030]">Printing from {formatKes(lowest.bw)} a page →</Link>}
            </article>
          ))}
        </div>
      </section>

      <section id="plan" className="mt-14 scroll-mt-24" aria-labelledby="plan-heading">
        <h2 id="plan-heading" className="font-display text-3xl font-medium tracking-tight">Plan your tender in a minute</h2>
        <p className="mt-2 max-w-2xl text-neutral-600">Enter the closing date to see the timeline, tick the documents you already have, and ask for a fixed quote.</p>
        <div className="mt-6"><TenderPlanner whatsappBase={wa} /></div>
      </section>

      <section className="mt-14 grid gap-6 rounded-3xl bg-[#fff5f6] p-6 sm:p-8 lg:grid-cols-[1fr_1.4fr]" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="font-display text-3xl font-medium tracking-tight">Tender questions</h2>
        <dl className="space-y-4">
          {faqs.map((faq) => <div key={faq.q}><dt className="font-bold">{faq.q}</dt><dd className="mt-1 text-sm leading-6 text-neutral-600">{faq.a}</dd></div>)}
        </dl>
      </section>

      <RelatedServices current="tenders" heading="Other office services" />
      <ServiceCtaBar href="#plan" label="Plan my tender" whatsappText="Hello ProPrint, I need help with a tender." />
    </div>
  );
}
