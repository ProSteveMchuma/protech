import type { Metadata } from "next";
import Link from "next/link";
import { ServiceNav } from "@/components/services/ServiceNav";
import { ServiceFacts } from "@/components/services/ServiceFacts";
import { ServiceCtaBar } from "@/components/services/ServiceCtaBar";

import { JsonLd } from "@/components/JsonLd";
import { WebsiteBuilder } from "@/components/services/WebsiteBuilder";
import { products } from "@/lib/printshop/catalog";
import { formatKes } from "@/lib/printshop/pricing";
import { DEPOSIT_PERCENT, WEB_CARE_MONTHLY_KES, WEB_EXTRA_HOUR_KES, WEB_REVISION_ROUNDS, webPackages } from "@/lib/printshop/services";
import { RelatedServices } from "@/components/services/RelatedServices";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const description = `Website design in Nairobi from ${formatKes(webPackages[0].priceKes)}: landing pages, business websites and online shops with M-Pesa checkout. Domain and hosting included for the first year.`;

export const metadata: Metadata = {
  title: `Website Design in Nairobi, Kenya | From ${formatKes(webPackages[0].priceKes)}`,
  description,
  alternates: { canonical: "/web-design" },
  openGraph: { title: "Website design in Nairobi | ProPrint", description, url: "/web-design" },
  keywords: ["website design Nairobi", "web design Kenya", "website cost Kenya", "ecommerce website Kenya", "M-Pesa website", "school website Kenya", "Sacco website"],
};

const faqs = [
  { q: "How much does a website cost in Kenya?", a: `With us, a one-page landing site is ${formatKes(webPackages[0].priceKes)}, a full business website is ${formatKes(webPackages[1].priceKes)} and an online shop with M-Pesa checkout is ${formatKes(webPackages[2].priceKes)}. Domain and hosting for the first year are included, and the price is fixed before we start.` },
  { q: "How long does it take to build a website?", a: `About ${webPackages[0].days} days for a landing page, ${webPackages[1].days} days for a business website and ${webPackages[2].days} days for an online shop, counted from the deposit and your content.` },
  { q: "What do I need to start?", a: `Your logo, a few photos and the wording for each page. We help with any of these. Pay the ${DEPOSIT_PERCENT}% deposit and we send a first draft within a week.` },
  { q: "How many changes can I ask for?", a: `${WEB_REVISION_ROUNDS} rounds of changes are included. Work beyond that is ${formatKes(WEB_EXTRA_HOUR_KES)} an hour, agreed before we start.` },
  { q: "Who owns the website?", a: "You do. The domain is registered in your business name and you get the admin login at launch." },
  { q: "What happens after the first year?", a: `Domain and hosting renew yearly. The optional care plan is ${formatKes(WEB_CARE_MONTHLY_KES)} a month and covers hosting, updates, backups and small text or photo changes.` },
  { q: "Can customers pay by M-Pesa?", a: "Yes. The online shop package includes M-Pesa checkout, and any package can add a Paybill or Till number with payment instructions." },
];

const industries = [
  { who: "Schools", what: "Admissions, fees structure, term dates, news and a photo gallery parents can open on any phone.", href: "/solutions/school-branding" },
  { who: "Saccos", what: "Products, loan calculators, AGM notices and downloadable forms, so members stop calling the office.", href: "/solutions/sacco-agm-materials" },
  { who: "Churches", what: "Service times, sermons, events and giving by M-Pesa Paybill.", href: "/solutions/church-printing" },
  { who: "NGOs", what: "Programmes, reports, donor logos and a clear way to contact the team.", href: "/solutions/ngo-visibility-materials" },
  { who: "Clinics and law firms", what: "Services, opening hours, WhatsApp booking and a map, built to show up when people search nearby.", href: "" },
  { who: "Shops and restaurants", what: "A catalogue or menu with prices and M-Pesa checkout or WhatsApp ordering.", href: "" },
];

const steps = [
  { title: "Chat", text: "A 20-minute call or WhatsApp chat about your customers and what the site must do." },
  { title: "Draft", text: "A clickable first draft on your phone within 7 days of the deposit." },
  { title: "Refine", text: `${WEB_REVISION_ROUNDS} rounds of changes until it reads and looks right.` },
  { title: "Launch", text: "We connect the domain, set up Google and hand you the keys." },
];

export default function WebDesignPage() {
  const wa = whatsappHref();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-40 pt-10 sm:px-6 md:pb-10">
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/business-services" }, { name: "Website design", path: "/web-design" }]), faqJsonLd(faqs), serviceJsonLd("web-design", description, webPackages.map((pkg) => ({ name: pkg.name, priceKes: pkg.priceKes, unit: "per website" })))]} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / <Link href="/business-services">Services</Link> / Website design</nav>
      <div className="mt-4"><ServiceNav current="web-design" /></div>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#ff0030]">Website design</p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">A website that gets you customers, not just compliments.</h1>
          <p className="mt-4 max-w-xl leading-7 text-neutral-600">Fast on a phone, found on Google and ready for M-Pesa. Fixed prices, a draft in a week, and you own everything.</p>
          <ServiceFacts slug="web-design" />
          <a href="#builder" className="mt-6 inline-flex h-12 items-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white">Price my website</a>
        </div>
        {/* The shop the visitor is standing in is the portfolio piece. */}
        <aside className="rounded-3xl bg-neutral-950 p-6 text-white">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ff6b84]">Built by us: this website</p>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <div><dt className="text-xs text-neutral-400">Products online</dt><dd className="font-mono text-3xl font-bold tabular-nums">{products.length}</dd></div>
            <div><dt className="text-xs text-neutral-400">Checkout</dt><dd className="text-xl font-black">M-Pesa</dd></div>
            <div><dt className="text-xs text-neutral-400">Search</dt><dd className="text-sm font-bold">Live suggestions, typo-proof</dd></div>
            <div><dt className="text-xs text-neutral-400">Built for</dt><dd className="text-sm font-bold">Phones first, 47 counties</dd></div>
          </dl>
          <p className="mt-4 text-xs text-neutral-400">Try the search bar above, then picture it on your own site.</p>
        </aside>
      </div>

      <section className="mt-14" aria-labelledby="packages-heading">
        <h2 id="packages-heading" className="font-display text-3xl font-medium tracking-tight">Three ways to start</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {webPackages.map((pkg, index) => (
            <article key={pkg.slug} className={`flex flex-col rounded-3xl border p-6 ${index === 1 ? "border-[#ff0030] bg-[#fff5f6]" : "border-neutral-200"}`}>
              {index === 1 && <span className="mb-3 w-fit rounded-full bg-[#ff0030] px-3 py-1 text-[11px] font-black uppercase tracking-widest text-white">Most chosen</span>}
              <h3 className="text-xl font-black">{pkg.name}</h3>
              <p className="mt-1 text-sm text-neutral-600">{pkg.bestFor}</p>
              <p className="mt-4 font-mono text-3xl font-bold tabular-nums">{formatKes(pkg.priceKes)}</p>
              <p className="text-xs text-neutral-500">Live in about {pkg.days} days</p>
              <ul className="mt-4 space-y-2 text-sm text-neutral-700">{pkg.includes.map((line) => <li key={line} className="flex gap-2"><span className="text-[#ff0030]">●</span>{line}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section id="builder" className="mt-14 scroll-mt-24" aria-labelledby="builder-heading">
        <h2 id="builder-heading" className="font-display text-3xl font-medium tracking-tight">Build your quote in 30 seconds</h2>
        <p className="mt-2 max-w-2xl text-neutral-600">Pick a package, tick what you need and see the price. Send it to us on WhatsApp and we reply the same day.</p>
        <div className="mt-6"><WebsiteBuilder whatsappBase={wa} /></div>
      </section>

      <section className="mt-14" aria-labelledby="process-heading">
        <h2 id="process-heading" className="font-display text-3xl font-medium tracking-tight">From chat to launch</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-neutral-200 p-5">
              <span className="font-mono text-sm font-bold text-[#ff0030]">0{index + 1}</span>
              <h3 className="mt-1 text-lg font-black">{step.title}</h3>
              <p className="mt-1 text-sm leading-6 text-neutral-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14" aria-labelledby="industries-heading">
        <h2 id="industries-heading" className="font-display text-3xl font-medium tracking-tight">Websites for Kenyan organisations</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((item) => (
            <li key={item.who} className="rounded-2xl border border-neutral-200 p-5">
              <h3 className="font-black">{item.who}</h3>
              <p className="mt-1 text-sm leading-6 text-neutral-600">{item.what}</p>
              {item.href && <Link href={item.href} className="mt-2 inline-block text-xs font-black uppercase tracking-widest text-[#ff0030]">Their print needs →</Link>}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14 grid gap-6 rounded-3xl bg-[#fff5f6] p-6 sm:p-8 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-medium tracking-tight">Website design questions</h2>
          <p className="mt-3 text-neutral-700">Need print too? Launch with matching business cards, flyers and a roll-up from <Link href="/shop" className="font-bold underline">our shop</Link>.</p>
        </div>
        <dl className="space-y-4">
          {faqs.map((faq) => (
            <div key={faq.q}><dt className="font-bold text-neutral-950">{faq.q}</dt><dd className="mt-1 text-sm leading-6 text-neutral-600">{faq.a}</dd></div>
          ))}
        </dl>
      </section>

      <RelatedServices current="web-design" />
      <ServiceCtaBar href="#builder" label="Price my website" whatsappText="Hello ProPrint, I need a website." />
    </div>
  );
}
