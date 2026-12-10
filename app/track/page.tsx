import type { Metadata } from "next";
import Link from "next/link";
import { TrackForm } from "@/components/store/TrackForm";

export const metadata: Metadata = {
  title: "Track your order",
  description: "See where your ProPrint order is: payment confirmed, printing, out for delivery or delivered.",
  alternates: { canonical: "/track" },
};

const preview = ["Order placed", "Payment confirmed", "Printing", "Out for delivery", "Delivered"];

export default function TrackPage() {
  return (
    <div className="bg-neutral-50 px-4 py-10 sm:py-14">
      <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2 md:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-[#ff0030]">Order tracking</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">Where is my order?</h1>
          <p className="mt-3 leading-7 text-neutral-600">Enter the M-Pesa code you paid with and your phone number. You will see every step, from printing to your door.</p>
          <ol className="mt-6 grid gap-2">
            {preview.map((step, index) => (
              <li key={step} className="flex items-center gap-3 text-sm font-semibold text-neutral-700"><span className="grid size-7 place-items-center rounded-full bg-neutral-900 font-mono text-xs text-white">{index + 1}</span>{step}</li>
            ))}
          </ol>
        </div>
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-100 sm:p-7" aria-label="Find your order">
          <TrackForm />
          <p className="mt-4 text-xs leading-5 text-neutral-500">Signed in? Your orders are also in <Link href="/account" className="font-bold text-neutral-800 underline">your account</Link>. The tracking link is in every order email too.</p>
        </section>
      </div>
    </div>
  );
}
