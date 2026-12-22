import Link from "next/link";
import { PACKAGE_HEADCOUNTS, packageQuote, type CorporatePackage } from "@/lib/printshop/corporate-packages";
import { formatKes } from "@/lib/printshop/pricing";
import { whatsappHref } from "@/lib/whatsapp";

const tierStyle: Record<string, string> = {
  Bronze: "bg-[#a0622d] text-white",
  Silver: "bg-neutral-400 text-white",
  Gold: "bg-[#c9a227] text-neutral-950",
};

export function CorporatePackageCard({ pkg }: { pkg: CorporatePackage }) {
  const quotes = PACKAGE_HEADCOUNTS.map((people) => packageQuote(pkg, people));
  const first = quotes[0];
  return (
    <article id={pkg.slug} className="flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="relative aspect-[4/3] bg-neutral-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pkg.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        {pkg.tier && <span className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-black uppercase tracking-widest ${tierStyle[pkg.tier]}`}>{pkg.tier}</span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-black tracking-tight">{pkg.name}</h3>
        <p className="mt-1 text-sm text-neutral-600">{pkg.line}</p>
        <ul className="mt-4 space-y-1.5 text-sm">
          {first.lines.map((line) => (
            <li key={line.label} className="flex justify-between gap-3">
              <Link href={`/product/${line.slug}`} className="font-medium text-neutral-800 hover:text-[#ff0030]">{line.label}</Link>
              <span className="shrink-0 font-mono tabular-nums text-neutral-500">{formatKes(Math.round(line.totalKes / first.people))}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="whitespace-nowrap font-mono text-3xl font-black tabular-nums">{formatKes(first.perPersonKes)}</span>
          <span className="text-xs text-neutral-500">per person, for {first.people}</span>
        </div>
        <table className="mt-3 w-full text-xs">
          <caption className="sr-only">Total price by team size</caption>
          <thead><tr className="text-left text-neutral-500"><th className="py-1 font-semibold">Team</th><th className="py-1 text-right font-semibold">Per person</th><th className="py-1 text-right font-semibold">Total</th></tr></thead>
          <tbody className="divide-y divide-neutral-100">
            {quotes.map((quote) => (
              <tr key={quote.people}>
                <td className="py-1.5">{quote.people} people</td>
                <td className="py-1.5 text-right font-mono tabular-nums">{formatKes(quote.perPersonKes)}</td>
                <td className="py-1.5 text-right font-mono font-bold tabular-nums">{formatKes(quote.totalKes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-auto flex flex-wrap items-center gap-4 pt-5">
          <Link href={`/contact?product=${pkg.slug}`} className="inline-flex h-11 items-center rounded-2xl bg-[#ff0030] px-5 text-xs font-black uppercase tracking-widest text-white">Request this package</Link>
          <a href={whatsappHref(`Hello ProPrint, I'd like the ${pkg.name} for my team. We are ___ people.`)} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#128C7E]">Ask on WhatsApp</a>
        </div>
      </div>
    </article>
  );
}
