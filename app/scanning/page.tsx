import type { Metadata } from "next";
import Link from "next/link";
import { ServiceNav } from "@/components/services/ServiceNav";
import { ServiceFacts } from "@/components/services/ServiceFacts";
import { ServiceCtaBar } from "@/components/services/ServiceCtaBar";

import { JsonLd } from "@/components/JsonLd";
import { ScanCalculator } from "@/components/services/ScanCalculator";
import { formatKes } from "@/lib/printshop/pricing";
import { BULK_SCAN_FROM_PAGES, scanRates } from "@/lib/printshop/services";
import { RelatedServices } from "@/components/services/RelatedServices";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const description = `Document scanning and digitisation in Nairobi from ${formatKes(scanRates.bulk.perPageKes)} a page: searchable PDFs, named files, office pickup and secure return of your originals.`;

export const metadata: Metadata = {
  title: `Document Scanning in Nairobi | From ${formatKes(scanRates.bulk.perPageKes)} a Page`,
  description,
  alternates: { canonical: "/scanning" },
  openGraph: { title: "Document scanning in Nairobi | ProPrint", description, url: "/scanning" },
  keywords: ["document scanning Nairobi", "digitisation services Kenya", "scanning price per page Kenya", "records digitization Kenya", "HR file scanning", "Sacco records scanning"],
};

const process = [
  { title: "We collect", text: "Sealed boxes picked up from your office, with a signed list of what left." },
  { title: "We prepare", text: "Staples out, pages flattened, files kept in their original order." },
  { title: "We scan", text: "300 dpi, both sides, colour where it matters." },
  { title: "We check", text: "Every file is page-counted and named the way you file it, e.g. by member number." },
  { title: "You search", text: "Searchable PDFs by Google Drive link or USB, plus an index spreadsheet." },
  { title: "We return", text: "Originals back in their boxes, or shredded with a certificate if you ask." },
];

const uses = ["Staff and HR files", "SACCO member records", "Student and exam records", "Contracts and title documents", "Invoices and receipts for KRA", "Architectural drawings"];

const faqs = [
  { q: "How much does document scanning cost in Kenya?", a: `With us, walk-in scans are ${formatKes(scanRates.walkIn.perPageKes)} a page. Office jobs of ${BULK_SCAN_FROM_PAGES.toLocaleString("en-KE")} pages or more are ${formatKes(scanRates.bulk.perPageKes)} a page, and large drawings up to A3 are ${formatKes(scanRates.large.perPageKes)} each. The calculator above shows your total, including pickup.` },
  { q: "Is it confidential?", a: "Yes. Named staff handle your files, we sign a confidentiality agreement on request, and digital copies are deleted from our systems after you confirm delivery." },
  { q: "What do I get back?", a: "Searchable PDFs you can find by typing a word, named to your filing system, plus a spreadsheet index. Your originals come back in their boxes." },
  { q: "When does the bulk rate apply?", a: `From ${BULK_SCAN_FROM_PAGES.toLocaleString("en-KE")} A4 pages in one job. Below that, scans are ${formatKes(scanRates.walkIn.perPageKes)} a page.` },
  { q: "What about bound books or damaged pages?", a: "We look first and quote those separately, because they are scanned by hand." },
];

export default function ScanningPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-40 pt-10 sm:px-6 md:pb-10">
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/business-services" }, { name: "Scanning", path: "/scanning" }]), faqJsonLd(faqs), serviceJsonLd("scanning", description, [{ name: "Walk-in scanning", priceKes: scanRates.walkIn.perPageKes, unit: "per page" }, { name: `Bulk scanning, from ${BULK_SCAN_FROM_PAGES.toLocaleString("en-KE")} pages`, priceKes: scanRates.bulk.perPageKes, unit: "per page" }, { name: "Large format scanning", priceKes: scanRates.large.perPageKes, unit: "per sheet" }])]} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / <Link href="/business-services">Services</Link> / Scanning</nav>
      <div className="mt-4"><ServiceNav current="scanning" /></div>
      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-[#ff0030]">Scanning and digitisation</p>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Find any file in 3 seconds, not 3 hours.</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">We turn cabinets of paper into searchable PDFs from {formatKes(scanRates.bulk.perPageKes)} a page, collect from your office and bring the originals back.</p>
      <ServiceFacts slug="scanning" />

      <section id="estimate" className="mt-8 scroll-mt-28" aria-label="Scanning estimate"><ScanCalculator whatsappBase={whatsappHref()} /></section>

      <section className="mt-12" aria-labelledby="process-heading">
        <h2 id="process-heading" className="font-display text-3xl font-medium tracking-tight">How a scanning job runs</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {process.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-neutral-200 p-5">
              <span className="font-mono text-sm font-bold text-[#ff0030]">0{index + 1}</span>
              <h3 className="mt-1 text-lg font-black">{step.title}</h3>
              <p className="mt-1 text-sm leading-6 text-neutral-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12" aria-labelledby="uses-heading">
        <h2 id="uses-heading" className="font-display text-3xl font-medium tracking-tight">What we digitise</h2>
        <ul className="mt-4 flex flex-wrap gap-2">{uses.map((use) => <li key={use} className="rounded-full bg-neutral-100 px-4 py-2 text-sm font-semibold text-neutral-700">{use}</li>)}</ul>
      </section>

      <section className="mt-12 rounded-3xl bg-[#fff5f6] p-6 sm:p-8" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="font-display text-3xl font-medium tracking-tight">Scanning questions</h2>
        <dl className="mt-6 grid gap-5 lg:grid-cols-2">
          {faqs.map((faq) => <div key={faq.q}><dt className="font-bold">{faq.q}</dt><dd className="mt-1 text-sm leading-6 text-neutral-600">{faq.a}</dd></div>)}
        </dl>
      </section>

      <RelatedServices current="scanning" />
      <ServiceCtaBar href="#estimate" label="Estimate my job" whatsappText="Hello ProPrint, I need documents scanned." />
    </div>
  );
}
