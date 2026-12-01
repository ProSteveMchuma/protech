import type { Metadata } from "next";
import Link from "next/link";
import { business } from "@/lib/config";
import { DEFECT_REVIEW_BUSINESS_DAYS, REFUND_BUSINESS_DAYS, RETURN_WINDOW_DAYS, TRIM_TOLERANCE_MM } from "@/lib/printshop/returns";
import { whatsappDisplay, whatsappHref } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Returns and Reprint Policy",
  description: `Printed the wrong way? Report a defect within ${RETURN_WINDOW_DAYS} days and ProPrint reprints it free or refunds you. How defective orders, reprints and refunds work.`,
  alternates: { canonical: "/returns" },
};

const covered = [
  "Printing defects: smudges, streaks, banding, missing ink or poor print quality",
  "A job that does not match the proof you approved: wrong text, layout, size, material, finish or colour",
  "The wrong quantity, or the wrong product",
  "Items damaged in delivery",
  "Faulty hardware we supplied, such as a roll-up or X-banner stand that does not stand or retract",
];

const notCovered = [
  "Mistakes that were in the artwork or proof you approved, including spelling, phone numbers and logos",
  "Changing your mind, or no longer needing the items, after printing has started",
  "Low-resolution images you supplied after we warned you about the quality",
  `Normal variation: slight colour differences between screen and print, or between print runs, and trimming within ${TRIM_TOLERANCE_MM} mm`,
  "Damage from misuse, washing outside the care instructions, or wear after delivery",
];

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-black tracking-tight">Returns and reprint policy</h1>
      <p className="mt-4 leading-7 text-neutral-700">
        Everything we sell is printed to order for you, so we cannot take back items that were printed correctly. If we get it wrong, we fix it: tell us within {RETURN_WINDOW_DAYS} days of collection or delivery, and we reprint the job free or refund you.
      </p>

      <section className="mt-10" aria-labelledby="covered">
        <h2 id="covered" className="text-xl font-black tracking-tight">What we put right</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-neutral-700">
          {covered.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="not-covered">
        <h2 id="not-covered" className="text-xl font-black tracking-tight">What is not a defect</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-neutral-700">
          {notCovered.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="how">
        <h2 id="how" className="text-xl font-black tracking-tight">How to report a defect</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-neutral-700">
          <li>Within {RETURN_WINDOW_DAYS} days of collection or delivery, send your order number and clear photos of the problem on <a href={whatsappHref("Hello ProPrint, I want to report a problem with my order.")} className="font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2" target="_blank" rel="noopener noreferrer">WhatsApp {whatsappDisplay()}</a> or email <a href={`mailto:${business.supportEmail}`} className="font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2">{business.supportEmail}</a>.</li>
          <li>Keep the items until we reply. We review every report within {DEFECT_REVIEW_BUSINESS_DAYS} business days and may ask to see the items or arrange to collect them.</li>
          <li>If the defect is ours, you choose: a free reprint or replacement, or a refund for the affected items. We cover any delivery cost for the replacement and for collecting the faulty items.</li>
        </ol>
      </section>

      <section className="mt-8" aria-labelledby="timing">
        <h2 id="timing" className="text-xl font-black tracking-tight">Reprints and refunds</h2>
        <div className="mt-3 grid gap-3 text-sm leading-6 text-neutral-700">
          <p>Reprints go into production straight away and follow the standard turnaround of about 3 business days. If part of an order is defective, we reprint or refund that part only.</p>
          <p>Refunds go back by M-Pesa to the number that paid, within {REFUND_BUSINESS_DAYS} business days of approving the claim. If delivery was charged on a defective order, it is refunded too.</p>
          <p>Reports made after {RETURN_WINDOW_DAYS} days are still worth sending. We look at each one, but cannot promise a reprint or refund.</p>
        </div>
      </section>

      <p className="mt-10 text-sm leading-6 text-neutral-600">
        This policy sits alongside our <Link href="/terms" className="font-semibold text-neutral-950 underline decoration-red-200 underline-offset-2">print terms</Link>. It does not affect your rights under Kenyan consumer protection law.
      </p>
    </div>
  );
}
