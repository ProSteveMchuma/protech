import Link from "next/link";
import { services, type ServiceSlug } from "@/lib/printshop/services";

/** Pills across the top of every service page, so visitors can hop between services in one tap. */
export function ServiceNav({ current }: { current: ServiceSlug }) {
  return (
    <nav aria-label="Services" className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2">
        <li><Link href="/business-services" className="inline-flex h-10 items-center rounded-full border border-neutral-200 px-4 text-sm font-semibold text-neutral-600 hover:border-neutral-400">All services</Link></li>
        {services.map((service) => {
          const active = service.slug === current;
          return (
            <li key={service.slug}>
              <Link href={service.href} aria-current={active ? "page" : undefined} className={`inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold ${active ? "bg-neutral-950 text-white" : "border border-neutral-200 text-neutral-700 hover:border-[#ff0030] hover:text-[#ff0030]"}`}>
                {service.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
