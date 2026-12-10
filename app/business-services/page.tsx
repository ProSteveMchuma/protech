import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { DEPOSIT_PERCENT, servicePriceLabel, services } from "@/lib/printshop/services";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const description = "Everything ProPrint does in one place: printing, corporate gifts, 2027 diaries, website design, bulk document printing, scanning, graphic design and tender bids. Prices you see before you order, delivery across Kenya.";

export const metadata: Metadata = {
  title: "All Services: Printing, Gifts, Websites, Scanning and Tenders",
  description,
  alternates: { canonical: "/business-services" },
  openGraph: { title: "All ProPrint services | ProPrint", description, url: "/business-services" },
  keywords: ["business services Nairobi", "office services Kenya", "website design Nairobi", "bulk printing Nairobi", "document scanning Nairobi", "graphic design Nairobi", "tender preparation Kenya", "corporate gifts Kenya"],
};

/** Shop sections that sit beside the office services, so this page lists everything in one place. */
const shopOfferings = [
  { href: "/shop", title: "Printing", line: "Business cards, flyers, banners, stickers, apparel and packaging, priced on every product.", price: "Price on every product", who: "Every business, school and event", turnaround: "Standard 3 working days" },
  { href: "/corporate-gifts", title: "Corporate gifts", line: "Mugs, flasks, bottles, bags, pens, power banks and executive gift sets with your logo.", price: "Logo included in the price", who: "Staff, clients and events, from 1 piece", turnaround: "About 3 working days" },
  { href: "/diaries", title: "2027 diaries", line: "Executive diaries in A4, B5 and A5 with your logo on the cover.", price: "A4, B5 and A5 sizes", who: "Staff and client gifts", turnaround: "About 3 working days" },
];

const needs = [
  { need: "I need things printed", href: "/shop" },
  { need: "I need gifts with our logo", href: "/corporate-gifts" },
  { need: "I need a website", href: "/web-design" },
  { need: "I have a big PDF to print", href: "/bulk-printing" },
  { need: "I want to scan our files", href: "/scanning" },
  { need: "I have no design yet", href: "/product/graphic-design-service" },
  { need: "We are bidding for a tender", href: "/tenders" },
];

const faqs = [
  { q: "Can one company handle our printing, gifts, website and records?", a: "Yes. Many offices use us for all of it: printed materials and branded gifts, the website, and scanning old files into searchable PDFs. One contact, one invoice." },
  { q: "Do you work with offices outside Nairobi?", a: "Yes. Websites are built remotely, printed work and gifts are delivered to all 47 counties, and scanning pickups are arranged for larger jobs." },
  { q: "How do we pay?", a: `By M-Pesa Paybill or bank transfer on our invoice. Larger jobs start with a ${DEPOSIT_PERCENT}% deposit and the balance on delivery.` },
  { q: "Can we get a formal quotation first?", a: "Yes. Add items to your cart and choose Get a formal quotation, or message us on WhatsApp and we send a numbered quote the same day." },
];

export default function ServicesPage() {
  const cards = [...shopOfferings, ...services.map((service) => ({ href: service.href, title: service.title, line: service.line, price: servicePriceLabel(service), who: service.who, turnaround: service.turnaround }))];
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/business-services" }]),
          faqJsonLd(faqs),
          { "@context": "https://schema.org", "@type": "ItemList", name: "ProPrint services", itemListElement: cards.map((card, index) => ({ "@type": "ListItem", position: index + 1, name: card.title, url: absoluteUrl(card.href) })) },
        ]}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / Services</nav>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium tracking-tight sm:text-5xl">Everything we do, in one place</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">Printing, branded gifts and diaries, websites, document printing, scanning, design and tender bids from one Nairobi team. Every service shows its price or how it is quoted.</p>

      <section className="mt-8" aria-labelledby="need-heading">
        <h2 id="need-heading" className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">What do you need?</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {needs.map((item) => (
            <li key={item.href}><Link href={item.href} className="inline-flex min-h-11 items-center rounded-full border border-neutral-200 px-4 text-sm font-semibold hover:border-[#ff0030] hover:text-[#ff0030]">{item.need} →</Link></li>
          ))}
        </ul>
      </section>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <li key={card.href}>
            <Link href={card.href} className="group flex h-full flex-col rounded-3xl border border-neutral-200 p-6 hover:border-[#ff0030]">
              <h2 className="text-xl font-black group-hover:text-[#ff0030]">{card.title}</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{card.line}</p>
              <dl className="mt-4 grid gap-1.5 text-sm">
                <div className="flex gap-2"><dt className="w-20 shrink-0 text-neutral-500">For</dt><dd className="font-semibold">{card.who}</dd></div>
                <div className="flex gap-2"><dt className="w-20 shrink-0 text-neutral-500">Timing</dt><dd className="font-semibold">{card.turnaround}</dd></div>
              </dl>
              <p className="mt-auto pt-5 text-lg font-black">{card.price}</p>
              <span className="mt-2 text-xs font-black uppercase tracking-widest text-[#ff0030]">See details →</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-14 grid gap-6 rounded-3xl bg-[#fff5f6] p-6 sm:p-8 lg:grid-cols-[1fr_1.4fr]" aria-labelledby="services-faq">
        <div>
          <h2 id="services-faq" className="font-display text-3xl font-medium tracking-tight">Questions offices ask</h2>
          <a href={whatsappHref("Hello ProPrint, I need a quote for office services.")} className="mt-5 inline-flex h-12 items-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white" target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
        </div>
        <dl className="space-y-4">
          {faqs.map((faq) => <div key={faq.q}><dt className="font-bold">{faq.q}</dt><dd className="mt-1 text-sm leading-6 text-neutral-600">{faq.a}</dd></div>)}
        </dl>
      </section>
    </div>
  );
}
