import type { Metadata } from "next";
import { shareImage } from "@/lib/seo";
import { NeedFinder } from "@/components/finder/NeedFinder";
import { isFinderNeed, isFinderWho, recommendKit } from "@/lib/printshop/finder";

const description = "Not sure what to print? Tap who you are and what's coming up, and get a ready kit of products with prices, delivered across Kenya.";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ who?: string; need?: string }> }): Promise<Metadata> {
  const { who, need } = await searchParams;
  const kit = isFinderWho(who) && isFinderNeed(need) ? recommendKit(who, need) : null;
  const title = kit ? `${kit.title} for a ${kit.whoLabel.toLowerCase()}` : "What do you need? Find your print kit in 2 taps";
  return {
    title,
    description,
    alternates: { canonical: "/find" },
    openGraph: { title: `${title} | ProPrint`, description, url: "/find", images: [shareImage] },
  };
}

export default async function FindPage({ searchParams }: { searchParams: Promise<{ who?: string; need?: string }> }) {
  const { who, need } = await searchParams;
  return (
    <main className="mx-auto max-w-4xl px-4 pb-40 pt-10 sm:px-6 md:pb-16">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-[#ff0030]">Need finder</p>
      <h1 className="mt-2 font-display text-4xl font-bold leading-[1.02] tracking-tight text-neutral-950 sm:text-5xl">
        Tell us what&apos;s happening. We&apos;ll tell you what to print.
      </h1>
      <p className="mt-3 max-w-2xl text-base text-neutral-600">Two taps give you a ready kit with prices. Add it all to your cart, or send it to us on WhatsApp for a quote.</p>
      <div className="mt-8">
        <NeedFinder initialWho={isFinderWho(who) ? who : null} initialNeed={isFinderNeed(need) ? need : null} />
      </div>
    </main>
  );
}
