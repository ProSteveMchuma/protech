import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { DiaryCard } from "@/components/store/DiaryCard";
import { business, pickup } from "@/lib/config";
import { DIARY_PRODUCT_SLUG, diaryPriceKes, diarySizes, diaryStyles } from "@/lib/printshop/diaries";
import { FREE_DELIVERY_FROM_KES, NAIROBI_DELIVERY_KES, OUTSIDE_NAIROBI_DELIVERY_KES, formatKes } from "@/lib/printshop/pricing";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { whatsappDisplay, whatsappHref } from "@/lib/whatsapp";

const description = `${diaryStyles.length} branded 2027 diary styles in A4, B5 and A5 with your logo on the cover. Corporate gifts for staff and clients, delivered across Kenya.`;

export const metadata: Metadata = {
  title: "Branded 2027 Diaries in Kenya: A4, B5 and A5 with Your Logo",
  description,
  alternates: { canonical: "/diaries" },
  openGraph: { title: "Branded 2027 Diaries | ProPrint", description, url: "/diaries", images: [{ url: "/images/diaries/b5-lat.jpg", alt: "Branded 2027 diaries" }] },
};

const faqs = [
  { q: "What does the price include?", a: "Your logo debossed or printed in one position on the front cover. Name personalisation, gift boxes and branded pens are quoted on request." },
  { q: "Is there a minimum order?", a: "The minimum is 10 diaries, in any mix of colours. Volume discounts start at 50: 5% off 50+, 10% off 100+, 12% off 250+ and 15% off 500+." },
  { q: "How long does branding take?", a: "About 3 business days after you approve the logo proof. Order by mid-December to have diaries before the new year." },
  { q: "Do you deliver outside Nairobi?", a: `Yes, to every county. Delivery is ${formatKes(NAIROBI_DELIVERY_KES)} in Nairobi and ${formatKes(OUTSIDE_NAIROBI_DELIVERY_KES)} elsewhere, free on orders over ${formatKes(FREE_DELIVERY_FROM_KES)}. You can also collect at ${pickup.address}.` },
];

export default function DiariesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "2027 Diaries", path: "/diaries" }]), faqJsonLd(faqs)]} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-500"><Link href="/">Home</Link> / 2027 Diaries</nav>
      <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium tracking-tight sm:text-5xl">Branded 2027 diaries</h1>
      <p className="mt-4 max-w-2xl leading-7 text-neutral-600">
        {diaryStyles.length} executive styles in A4, B5 and A5, finished with your logo on the cover. A gift your staff and clients use every working day of 2027.
      </p>
      <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
        {diarySizes.map(({ size }) => {
          const kes = diaryPriceKes(size);
          return kes === null ? null : (
            <div key={size}>
              <dt className="text-xs font-bold uppercase tracking-widest text-neutral-500">{size}</dt>
              <dd className="font-mono text-2xl font-bold tabular-nums text-neutral-950">{formatKes(kes)}</dd>
            </div>
          );
        })}
      </dl>
      <Link href={`/product/${DIARY_PRODUCT_SLUG}`} className="mt-6 inline-flex h-12 items-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white">
        Order branded diaries
      </Link>
      <nav aria-label="Diary sizes" className="mt-8 flex gap-2">
        {diarySizes.map(({ size }) => (
          <a key={size} href={`#${size.toLowerCase()}`} className="rounded-full border border-neutral-200 px-4 py-2 text-sm font-bold text-neutral-700 hover:border-[#ff0030] hover:text-[#ff0030]">{size}</a>
        ))}
      </nav>

      {diarySizes.map(({ size, title, blurb }) => (
        <section key={size} id={size.toLowerCase()} className="scroll-mt-24 pt-12">
          <h2 className="font-display text-3xl font-medium tracking-tight">{title}</h2>
          <p className="mt-2 max-w-2xl text-neutral-600">{blurb}</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {diaryStyles.filter((style) => style.size === size).map((style) => (
              <DiaryCard
                key={style.code}
                style={style}
                priceKes={diaryPriceKes(size)}
                orderHref={whatsappHref(`Hello ProPrint, I'd like branded 2027 diaries: ${style.code} ${style.name} (${size}). Colour: , Quantity: `)}
              />
            ))}
          </div>
        </section>
      ))}

      <section className="mt-14 grid gap-6 rounded-3xl bg-[#fff5f6] p-6 sm:p-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">How branding works</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-neutral-700">
            <li>Send your logo, ideally as a PDF or AI file.</li>
            <li>We send a proof showing the logo on your chosen style and colour.</li>
            <li>You approve and pay by M-Pesa Paybill <span className="font-mono tabular-nums">{business.paybill}</span>.</li>
            <li>Collect at {pickup.address} or get delivery to any county.</li>
          </ol>
          <p className="mt-4 text-sm text-neutral-600">
            Questions? WhatsApp <a href={whatsappHref("Hello ProPrint, I have a question about branded 2027 diaries.")} className="font-bold text-neutral-900 underline" target="_blank" rel="noopener noreferrer">{whatsappDisplay()}</a> with the style code, colour and quantity.
          </p>
        </div>
        <dl className="space-y-4">
          {faqs.map((faq) => (
            <div key={faq.q}>
              <dt className="font-bold text-neutral-950">{faq.q}</dt>
              <dd className="mt-1 text-sm leading-6 text-neutral-600">{faq.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
