import type { Metadata } from "next";
import { ContactForm } from "@/components/store/ContactForm";
import { business } from "@/lib/config";
import { productBySlug } from "@/lib/printshop/catalog";
import { packageBySlug } from "@/lib/printshop/corporate-packages";
import { whatsappDisplay, whatsappHref } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact Us and Request a Printing Quote",
  description: "Request a printing quote for business cards, banners, apparel, mugs and event sets. WhatsApp, email or visit us at Karen Green, Langata Road, Nairobi.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const query = await searchParams;
  // Corporate packages link here too; name them properly rather than showing the slug.
  const pkg = query.product ? packageBySlug(query.product) : undefined;
  const product = query.product ? productBySlug(query.product) ?? (pkg ? { title: pkg.name } : undefined) : undefined;
  const subject = product ? `Quote for ${product.title}` : query.product ? `Quote for ${query.product}` : "Printing quote";
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[.8fr_1.2fr]">
      <div>
        <h1 className="text-4xl font-black tracking-tight">Contact the desk</h1>
        <p className="mt-3 text-neutral-600">WhatsApp is the fastest way to send a file or a deadline. The form is there when you want a written quote.</p>
        <a href={whatsappHref(product ? `Hello ProPrint, I need a quote for ${product.title}.` : "Hello ProPrint, I need a print quote.")} className="mt-6 inline-flex h-12 items-center rounded-full bg-[#128C7E] px-5 font-semibold text-white" target="_blank" rel="noopener noreferrer">WhatsApp {whatsappDisplay()}</a>
        <dl className="mt-6 grid gap-3 text-sm">
          <div><dt className="font-semibold">Email</dt><dd><a className="text-[#ff0030]" href={`mailto:${business.supportEmail}`}>{business.supportEmail}</a></dd></div>
          <div><dt className="font-semibold">Paybill</dt><dd className="font-mono tabular-nums">{business.paybill}</dd></div>
          <div><dt className="font-semibold">Desk hours</dt><dd>Monday–Friday 8:00–18:00, Saturday 9:00–16:00 EAT</dd></div>
          <div><dt className="font-semibold">Office and collection</dt><dd>Karen Green, Langata Road</dd></div>
          <div><dt className="font-semibold">Production</dt><dd>Nairobi, with delivery to all 47 counties</dd></div>
        </dl>
      </div>
      <ContactForm defaultSubject={subject} />
    </div>
  );
}
