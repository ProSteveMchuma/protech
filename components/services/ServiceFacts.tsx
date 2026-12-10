import { servicePriceLabel, serviceBySlug, type ServiceSlug } from "@/lib/printshop/services";

/** Three facts every visitor looks for first: price, timing and who it is for. */
export function ServiceFacts({ slug }: { slug: ServiceSlug }) {
  const service = serviceBySlug(slug);
  const facts = [
    { label: "Price", value: servicePriceLabel(service) },
    { label: "Timing", value: service.turnaround },
    { label: "For", value: service.who },
  ];
  return (
    <dl className="mt-6 grid gap-2 sm:grid-cols-3">
      {facts.map((fact) => (
        <div key={fact.label} className="rounded-2xl bg-neutral-50 px-4 py-3 ring-1 ring-neutral-100">
          <dt className="text-[11px] font-black uppercase tracking-[0.16em] text-neutral-500">{fact.label}</dt>
          <dd className="mt-1 text-sm font-bold leading-5">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
