import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { formatKes } from "@/lib/printshop/pricing";
import { DEPOSIT_PERCENT, services } from "@/lib/printshop/services";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const description = `Website design, bulk document printing, document scanning and graphic design in Nairobi. Fixed prices you see before you order, pickup and delivery across Kenya.`;

export const metadata: Metadata = {
  title: "Office Services in Nairobi: Websites, Bulk Printing, Scanning",
  description,
  alternates: { canonical: "/business-services" },
  openGraph: { title: "Office services in Nairobi | ProPrint", description, url: "/business-services" },
  keywords: ["business services Nairobi", "office services Kenya", "website design Nairobi", "bulk printing Nairobi", "document scanning Nairobi", "graphic design Nairobi"],
};

const faqs = [
  { q: "Can one company handle our website, printing and records?", a: "Yes. Many offices use us for all three: the website, the printed reports and branded items, and scanning old files into searchable PDFs. One contact, one invoice." },
  { q: "Do you work with offices outside Nairobi?", a: "Yes. Websites are built remotely, printed work is delivered to all 47 counties, and scanning pickups are arranged for larger jobs." },
  { q: "How do we pay?", a: `By M-Pesa Paybill or bank transfer on our invoice. Larger jobs start with a ${DEPOSIT_PERCENT}% deposit and the balance on delivery.` },
  { q: "Can we get a formal quotation first?", a: "Yes. Add items to your cart and choose Get a formal quotation, or message us on WhatsApp with what you need and we send a numbered quote the same day." },
];

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/business-services" }]),
          faqJsonLd(faqs),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "ProPrint office services",
            itemListElement: [...services.map((service) => ({ name: service.title, href: service.href })), { name: "Tender bids", href: "/tenders" }].map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, url: absoluteUrl(item.href) })),
          },
        ]}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / Services</nav>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium tracking-tight sm:text-5xl">Office services in Nairobi, priced before you commit</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">Websites, bulk document printing, scanning and design from the same team that prints your business cards and banners. Every service has its price on the page, and most have a calculator so you know the total in seconds.</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {services.map((service) => (
          <li key={service.href}>
            <Link href={service.href} className="group flex h-full flex-col rounded-3xl border border-neutral-200 p-6 hover:border-[#ff0030]">
              <h2 className="text-xl font-black group-hover:text-[#ff0030]">{service.title}</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{service.line}</p>
              <p className="mt-4 font-mono text-2xl font-bold tabular-nums">From {formatKes(service.fromKes)} <span className="font-sans text-sm font-normal text-neutral-500">{service.unit}</span></p>
              <span className="mt-3 text-xs font-black uppercase tracking-widest text-[#ff0030]">See prices →</span>
            </Link>
          </li>
        ))}
        <li>
          <Link href="/tenders" className="group flex h-full flex-col rounded-3xl border border-neutral-200 p-6 hover:border-[#ff0030]">
            <h2 className="text-xl font-black group-hover:text-[#ff0030]">Tender bids</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">Bid documents, compliance papers, tender alerts and printing, delivered before the closing date.</p>
            <p className="mt-4 text-2xl font-black">Fixed quote per tender</p>
            <span className="mt-3 text-xs font-black uppercase tracking-widest text-[#ff0030]">Plan my tender →</span>
          </Link>
        </li>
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
