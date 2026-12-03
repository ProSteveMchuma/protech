import Link from "next/link";
import { formatKes } from "@/lib/printshop/pricing";
import { services, type ServiceSlug } from "@/lib/printshop/services";

/** Cross-links between service pages: helps visitors find the next job and spreads link weight. */
export function RelatedServices({ current, heading = "More from our office services" }: { current?: ServiceSlug; heading?: string }) {
  const others = services.filter((service) => service.slug !== current);
  return (
    <section className="mt-14" aria-labelledby="related-services">
      <h2 id="related-services" className="text-sm font-black uppercase tracking-widest text-neutral-500">{heading}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((service) => (
          <li key={service.slug}>
            <Link href={service.href} className="group flex h-full flex-col rounded-2xl border border-neutral-200 p-5 hover:border-[#ff0030]">
              <span className="font-black group-hover:text-[#ff0030]">{service.title}</span>
              <span className="mt-1 text-sm leading-6 text-neutral-600">{service.line}</span>
              <span className="mt-3 font-mono text-sm font-bold tabular-nums">From {formatKes(service.fromKes)} <span className="font-sans font-normal text-neutral-500">{service.unit}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
