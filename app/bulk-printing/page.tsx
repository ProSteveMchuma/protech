import type { Metadata } from "next";
import Link from "next/link";
import { ServiceNav } from "@/components/services/ServiceNav";
import { ServiceFacts } from "@/components/services/ServiceFacts";
import { ServiceCtaBar } from "@/components/services/ServiceCtaBar";

import { JsonLd } from "@/components/JsonLd";
import { BulkPrintCalculator } from "@/components/services/BulkPrintCalculator";
import { formatKes } from "@/lib/printshop/pricing";
import { printTiers } from "@/lib/printshop/services";
import { RelatedServices } from "@/components/services/RelatedServices";
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/lib/seo";
import { whatsappHref } from "@/lib/whatsapp";

const lowest = printTiers[printTiers.length - 1];
const description = `Bulk document printing in Nairobi from ${formatKes(lowest.bw)} a page. Upload a PDF, see the price instantly. Exam papers, reports, manuals and programmes, bound and delivered.`;

export const metadata: Metadata = {
  title: `Bulk Printing in Nairobi | From ${formatKes(lowest.bw)} a Page`,
  description,
  alternates: { canonical: "/bulk-printing" },
  openGraph: { title: "Bulk document printing in Nairobi | ProPrint", description, url: "/bulk-printing" },
  keywords: ["bulk printing Nairobi", "document printing Nairobi", "photocopy price per page Kenya", "exam paper printing", "printing cost per page Kenya", "report binding Nairobi"],
};

const uses = [
  { who: "Schools", what: "Exam papers, revision booklets and newsletters" },
  { who: "SACCOs and AGMs", what: "Annual reports, agendas and member packs" },
  { who: "Trainers and NGOs", what: "Training manuals, handouts and certificates" },
  { who: "Churches and events", what: "Programmes, hymn sheets and order of service" },
];

const howItWorks = [
  { title: "Drop in your PDF", text: "We count the pages on your phone. Nothing uploads until you order." },
  { title: "See the price", text: "Pick copies, colour, sides and finishing. The total updates as you go." },
  { title: "Send and pay", text: "Send the order on WhatsApp and pay by M-Pesa Paybill." },
  { title: "We print and bind", text: "Most jobs are ready in 1 to 3 working days." },
  { title: "Track to your door", text: "Follow each step online until it is delivered." },
];

const faqs = [
  { q: "How much is printing per page in Nairobi?", a: `Black and white starts at ${formatKes(printTiers[0].bw)} a side for small jobs and drops to ${formatKes(lowest.bw)} a side from ${lowest.from.toLocaleString("en-KE")} sides. Colour runs from ${formatKes(printTiers[0].colour)} down to ${formatKes(lowest.colour)} a side.` },
  { q: "How is the price worked out?", a: "By the number of printed sides in the whole job. The more you print, the lower the rate per side, and the calculator shows it before you order." },
  { q: "What file should I send?", a: "A PDF is best because it keeps your layout. Word files are fine; we convert them and send a PDF for you to check first." },
  { q: "How fast is it?", a: "Most jobs are ready in 1 to 3 working days. Tell us your deadline and we confirm it before printing." },
  { q: "Is my document kept private?", a: "Yes. Files are used only for your job and deleted after delivery. Exam papers are printed and packed by named staff." },
];

export default function BulkPrintingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-40 pt-10 sm:px-6 md:pb-10">
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/business-services" }, { name: "Bulk printing", path: "/bulk-printing" }]), faqJsonLd(faqs), serviceJsonLd("bulk-printing", description, printTiers.flatMap((tier) => [{ name: `Black and white, from ${tier.from.toLocaleString("en-KE")} sides`, priceKes: tier.bw, unit: "per A4 side" }, { name: `Colour, from ${tier.from.toLocaleString("en-KE")} sides`, priceKes: tier.colour, unit: "per A4 side" }]))]} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / <Link href="/business-services">Services</Link> / Bulk printing</nav>
      <div className="mt-4"><ServiceNav current="bulk-printing" /></div>
      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-[#ff0030]">Bulk document printing</p>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Drop in a PDF. See the price. Done.</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">From {formatKes(lowest.bw)} a page for big runs. Printed, stapled or bound, and delivered to your office or school.</p>
      <ServiceFacts slug="bulk-printing" />

      <section id="price" className="mt-8 scroll-mt-28" aria-label="Price calculator"><BulkPrintCalculator whatsappBase={whatsappHref()} /></section>

      <section className="mt-12" aria-labelledby="how-heading">
        <h2 id="how-heading" className="font-display text-3xl font-medium tracking-tight">From PDF to your door</h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {howItWorks.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-neutral-200 p-5">
              <span className="grid size-9 place-items-center rounded-full bg-neutral-950 font-mono text-sm font-bold text-white">{index + 1}</span>
              <h3 className="mt-3 font-black">{step.title}</h3>
              <p className="mt-1 text-sm leading-6 text-neutral-600">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-neutral-600">Already ordered? <Link href="/track" className="font-bold text-[#ff0030] underline">Track your order</Link> with your M-Pesa code.</p>
      </section>

      <section className="mt-12" aria-labelledby="rates-heading">
        <h2 id="rates-heading" className="font-display text-3xl font-medium tracking-tight">Rate per A4 side</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead><tr className="border-b border-neutral-200 text-neutral-500"><th className="py-3 pr-4 font-semibold">Sides in the job</th><th className="py-3 pr-4 font-semibold">Black and white</th><th className="py-3 font-semibold">Colour</th></tr></thead>
            <tbody>
              {printTiers.map((tier, index) => {
                const to = printTiers[index + 1]?.from;
                return (
                  <tr key={tier.from} className="border-b border-neutral-100">
                    <td className="py-3 pr-4 font-semibold">{to ? `${tier.from.toLocaleString("en-KE")} – ${(to - 1).toLocaleString("en-KE")}` : `${tier.from.toLocaleString("en-KE")} and more`}</td>
                    <td className="py-3 pr-4 font-mono tabular-nums">{formatKes(tier.bw)}</td>
                    <td className="py-3 font-mono tabular-nums">{formatKes(tier.colour)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-neutral-500">A double-sided sheet counts as two sides. Binding: see <Link href="/product/spiral-binding-services" className="underline">spiral binding</Link>.</p>
      </section>

      <section className="mt-12" aria-labelledby="uses-heading">
        <h2 id="uses-heading" className="font-display text-3xl font-medium tracking-tight">Who prints with us</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {uses.map((use) => <li key={use.who} className="rounded-2xl border border-neutral-200 p-5"><h3 className="font-black">{use.who}</h3><p className="mt-1 text-sm text-neutral-600">{use.what}</p></li>)}
        </ul>
      </section>

      <section className="mt-12 rounded-3xl bg-[#fff5f6] p-6 sm:p-8" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="font-display text-3xl font-medium tracking-tight">Bulk printing questions</h2>
        <dl className="mt-6 grid gap-5 lg:grid-cols-2">
          {faqs.map((faq) => <div key={faq.q}><dt className="font-bold">{faq.q}</dt><dd className="mt-1 text-sm leading-6 text-neutral-600">{faq.a}</dd></div>)}
        </dl>
      </section>

      <RelatedServices current="bulk-printing" />
      <ServiceCtaBar href="#price" label="Price my PDF" whatsappText="Hello ProPrint, I need bulk printing." />
    </div>
  );
}
