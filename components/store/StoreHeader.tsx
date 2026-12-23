"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { pickup } from "@/lib/config";
import { formatKes, FREE_DELIVERY_FROM_KES } from "@/lib/printshop/pricing";
import { servicePriceLabel, services } from "@/lib/printshop/services";
import { useCart } from "./CartProvider";
import { FestiveBar, FestiveHat, useFestive } from "./Festive";
import { SearchBox } from "./SearchBox";

const helpLinks = [
  { href: "/find", label: "Not sure? Find your kit" },
  { href: "/track", label: "Track an order" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
  { href: "/print-on-demand", label: "How ordering works" },
  { href: "/terms", label: "Print terms" },
];

export function StoreHeader() {
  const cart = useCart();
  const festive = useFestive();
  const [helpOpen, setHelpOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const helpRef = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (helpRef.current && !helpRef.current.contains(event.target as Node)) setHelpOpen(false);
      if (servicesRef.current && !servicesRef.current.contains(event.target as Node)) setServicesOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setHelpOpen(false);
        setServicesOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-100 bg-white/90 backdrop-blur-md">
      {festive ? (
        <FestiveBar freeDelivery={formatKes(FREE_DELIVERY_FROM_KES)} />
      ) : (
        <div className="border-b border-neutral-100 bg-[#fff5f6] py-1.5">
          <p className="px-4 text-center text-[11px] font-medium uppercase tracking-wider text-neutral-700 md:text-xs md:tracking-widest">
            Free delivery on orders over <span className="font-black text-[#ff0030] underline decoration-red-200 decoration-2">{formatKes(FREE_DELIVERY_FROM_KES)}</span>
            <span className="hidden md:inline"> — collect free at {pickup.address}</span>
          </p>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-8 lg:px-12">
        <Link href="/" aria-label="ProPrint home" className="relative shrink-0">
          {festive && <FestiveHat />}
          <Logo tone="shop" size={28} />
        </Link>

        <SearchBox placeholder="Search cards, banners, gifts, flasks…" className="hidden min-w-0 max-w-2xl flex-1 md:block" />

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <Link href="/shop" className="hidden text-sm font-black text-neutral-950 lg:inline">Shop</Link>
          <Link href="/merchandise" className="hidden text-sm font-black text-neutral-950 lg:inline">Merch</Link>
          <Link href="/find" className="hidden text-sm font-black text-[#ff0030] lg:inline">Find my kit</Link>
          <div className="relative hidden lg:block" ref={servicesRef}>
            <button type="button" className="flex items-center gap-1 text-sm font-black text-neutral-950" aria-expanded={servicesOpen} aria-controls="services-menu" onClick={() => setServicesOpen((open) => !open)}>
              Services
              <svg className={`size-3 transition ${servicesOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            {servicesOpen && (
              <div id="services-menu" className="absolute right-0 z-50 mt-2 w-[26rem] rounded-2xl border border-neutral-100 bg-white p-2 shadow-lg">
                {[{ href: "/corporate-gifts", title: "Corporate gifts", price: "Logo included in the price" }, { href: "/diaries", title: "2027 diaries", price: "A4, B5 and A5 with your logo" }, ...services.map((service) => ({ href: service.href, title: service.title, price: servicePriceLabel(service) }))].map((item) => (
                  <Link key={item.href} href={item.href} className="flex items-baseline justify-between gap-4 rounded-xl px-3 py-2.5 hover:bg-[#fff5f6]" onClick={() => setServicesOpen(false)}>
                    <span className="text-sm font-black text-neutral-900">{item.title}</span>
                    <span className="text-right text-xs text-neutral-500">{item.price}</span>
                  </Link>
                ))}
                <Link href="/business-services" className="mt-1 block rounded-xl bg-neutral-950 px-3 py-2.5 text-center text-xs font-black uppercase tracking-widest text-white" onClick={() => setServicesOpen(false)}>Compare all services</Link>
              </div>
            )}
          </div>
          <div className="relative hidden lg:block" ref={helpRef}>
            <button type="button" className="flex items-center gap-1 text-sm font-black text-neutral-950" aria-expanded={helpOpen} aria-controls="help-menu" onClick={() => setHelpOpen((open) => !open)}>
              Help
              <svg className={`size-3 transition ${helpOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            {helpOpen && (
              <div id="help-menu" className="absolute right-0 z-50 mt-2 w-52 rounded-xl border border-neutral-100 bg-white py-1 shadow-lg">
                {helpLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="block px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-[#fff5f6] hover:text-[#ff0030]" onClick={() => setHelpOpen(false)}>
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link href="/account" aria-label="Account" className="grid size-11 place-items-center rounded-full bg-neutral-50 text-neutral-700">
            <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          </Link>
          <button type="button" onClick={cart.toggleDrawer} aria-label={`Open cart${cart.count ? `, ${cart.count} item${cart.count === 1 ? "" : "s"}` : ""}`} className="flex items-center gap-2">
            <span className="relative grid size-11 place-items-center rounded-full bg-neutral-50">
              <svg className="size-6 text-neutral-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              {cart.count > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-[#ff0030] px-1 text-[10px] font-bold text-white">{cart.count}</span>}
            </span>
            <span className="hidden text-sm font-black uppercase tracking-widest lg:inline">Cart</span>
          </button>
        </div>
      </div>

      <div className="border-t border-neutral-100 px-4 pb-3 pt-2 md:hidden">
        <SearchBox placeholder="Search products, gifts, prices…" />
      </div>
    </header>
  );
}
