"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ShareButtons } from "@/components/store/ShareButtons";
import { useCart } from "@/components/store/CartProvider";
import { productBySlug, type CatalogProduct } from "@/lib/printshop/catalog";
import { finderNeeds, finderWho, kitReasons, recommendKit, type FinderNeed, type FinderWho } from "@/lib/printshop/finder";
import { productImage } from "@/lib/printshop/images";
import { defaultSpec, formatKes, quoteProduct, shelfPriceLabel } from "@/lib/printshop/pricing";
import { servicePriceLabel, services } from "@/lib/printshop/services";
import { whatsappHref } from "@/lib/whatsapp";

type Item = { product: CatalogProduct; reason: string; price: string; detail: string; line: ReturnType<typeof priceLine> };

function priceLine(product: CatalogProduct) {
  const spec = defaultSpec(product);
  const quoted = spec ? quoteProduct(product, spec) : null;
  if (!spec || !quoted) return null;
  return {
    slug: product.slug,
    title: product.title,
    quantity: quoted.quantity,
    unitKes: quoted.unitKes,
    totalKes: quoted.totalKes,
    summary: quoted.summary,
    spec: { ...spec, quantity: quoted.quantity, turnaround: quoted.job.turnaround },
  };
}

const chip = "flex min-h-16 flex-col justify-center rounded-2xl border px-4 py-3 text-left transition";

export function NeedFinder({ initialWho, initialNeed }: { initialWho: FinderWho | null; initialNeed: FinderNeed | null }) {
  const [who, setWho] = useState<FinderWho | null>(initialWho);
  const [need, setNeed] = useState<FinderNeed | null>(initialNeed);
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const cart = useCart();

  function choose(nextWho: FinderWho | null, nextNeed: FinderNeed | null) {
    setWho(nextWho);
    setNeed(nextNeed);
    setSkipped(new Set());
    setAdded(false);
    const params = new URLSearchParams();
    if (nextWho) params.set("who", nextWho);
    if (nextNeed) params.set("need", nextNeed);
    router.replace(`/find${params.size ? `?${params}` : ""}`, { scroll: false });
    if (nextWho && nextNeed) window.setTimeout(() => document.getElementById("kit")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    else if (nextWho) window.setTimeout(() => document.getElementById("need")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const kit = who && need ? recommendKit(who, need) : null;
  const items: Item[] = useMemo(() => {
    if (!kit) return [];
    return kit.products.flatMap((slug) => {
      const product = productBySlug(slug);
      if (!product) return [];
      const label = shelfPriceLabel(product);
      return [{ product, reason: kitReasons[slug] ?? "", price: label.price, detail: label.detail, line: priceLine(product) }];
    });
  }, [kit]);

  const chosen = items.filter((item) => item.line && !skipped.has(item.product.slug));
  const total = chosen.reduce((sum, item) => sum + (item.line?.totalKes ?? 0), 0);
  const quotedOnly = items.filter((item) => !item.line);
  const kitServices = kit ? services.filter((service) => kit.services.includes(service.slug)) : [];

  const waText = kit
    ? `Hi ProPrint, I'm a ${kit.whoLabel.toLowerCase()} and need a quote for: ${kit.needLabel.toLowerCase()}.\n\n${items.map((item) => `- ${item.product.title}`).join("\n")}\n\nQuantities and date: `
    : "";

  function addKit() {
    for (const item of chosen) if (item.line) cart.add(item.line);
    setAdded(true);
    cart.openDrawer();
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="who-h">
        <h2 id="who-h" className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">Step 1 · Who are you?</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {finderWho.map((item) => (
            <button key={item.key} type="button" aria-pressed={who === item.key} onClick={() => choose(item.key, need)}
              className={`${chip} ${who === item.key ? "border-[#ff0030] bg-[#fff1f3] ring-2 ring-[#ff0030]/20" : "border-neutral-200 bg-white hover:border-red-200"}`}>
              <span className="text-sm font-bold leading-tight text-neutral-950">{item.label}</span>
              <span className="mt-0.5 text-[11px] leading-tight text-neutral-500">{item.hint}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="need" aria-labelledby="need-h" className={who ? "" : "opacity-50"}>
        <h2 id="need-h" className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">Step 2 · What&apos;s coming up?</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {finderNeeds.map((item) => (
            <button key={item.key} type="button" aria-pressed={need === item.key} disabled={!who} onClick={() => choose(who, item.key)}
              className={`${chip} disabled:cursor-not-allowed ${need === item.key ? "border-[#ff0030] bg-[#fff1f3] ring-2 ring-[#ff0030]/20" : "border-neutral-200 bg-white hover:border-red-200"}`}>
              <span className="text-sm font-bold leading-tight text-neutral-950">{item.label}</span>
              <span className="mt-0.5 text-[11px] leading-tight text-neutral-500">{item.hint}</span>
            </button>
          ))}
        </div>
      </section>

      {kit && (
        <section id="kit" aria-labelledby="kit-h" className="scroll-mt-24 rounded-3xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ff0030]">Your {kit.title.toLowerCase()}</p>
          <h2 id="kit-h" className="mt-1 font-display text-2xl font-bold leading-tight text-neutral-950 sm:text-3xl">
            For a {kit.whoLabel.toLowerCase()}: {kit.needLabel.toLowerCase()}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">{kit.tip}</p>

          <ul className="mt-5 divide-y divide-neutral-100">
            {items.map((item) => {
              const on = item.line && !skipped.has(item.product.slug);
              return (
                <li key={item.product.slug} className="flex items-center gap-3 py-3">
                  {item.line ? (
                    <input type="checkbox" checked={!!on} aria-label={`Include ${item.product.title}`} className="size-5 flex-none accent-[#ff0030]"
                      onChange={() => setSkipped((prev) => { const next = new Set(prev); if (next.has(item.product.slug)) next.delete(item.product.slug); else next.add(item.product.slug); return next; })} />
                  ) : <span className="size-5 flex-none" aria-hidden="true" />}
                  <Image src={productImage(item.product)} alt="" width={120} height={120} className="size-14 flex-none rounded-xl bg-[#f8f6f4] object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/product/${item.product.slug}`} className="block truncate text-sm font-bold text-neutral-950 hover:text-[#ff0030]">{item.product.title}</Link>
                    <p className="truncate text-xs text-neutral-500">{item.reason}</p>
                  </div>
                  <div className="flex-none text-right">
                    <p className="font-mono text-sm font-bold tabular-nums text-neutral-950">{item.price.replace("From ", "")}</p>
                    <p className="text-[11px] text-neutral-500">{item.line ? item.detail : "we quote"}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-neutral-950 p-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-neutral-400">{chosen.length} item{chosen.length === 1 ? "" : "s"} at starting quantities</p>
              <p className="font-mono text-2xl font-bold tabular-nums">{formatKes(total)}</p>
              {quotedOnly.length > 0 && <p className="text-[11px] text-neutral-400">{quotedOnly.map((item) => item.product.title).join(", ")} quoted separately</p>}
            </div>
            <button type="button" disabled={!chosen.length} onClick={addKit} className="h-12 rounded-xl bg-[#ff0030] px-5 text-sm font-black text-white disabled:opacity-50">
              {added ? "Added. Open cart to adjust" : `Add ${chosen.length} to cart`}
            </button>
          </div>
          <p className="mt-2 text-xs text-neutral-500">You can change quantities and options in the cart before paying.</p>

          <div className="mt-5 flex flex-wrap gap-2">
            <a href={whatsappHref(waText)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-xl border border-neutral-950 px-4 text-sm font-bold text-neutral-950 hover:bg-neutral-950 hover:text-white">
              Get this kit quoted on WhatsApp
            </a>
          </div>

          {kitServices.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-neutral-500">Services that go with it</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {kitServices.map((service) => (
                  <Link key={service.slug} href={service.href} className="rounded-2xl border border-neutral-200 p-4 hover:border-red-200">
                    <p className="text-sm font-bold text-neutral-950">{service.title}</p>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-[#ff0030]">{servicePriceLabel(service)}</p>
                    <p className="mt-1 text-xs text-neutral-500">{service.line}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-neutral-100 pt-4">
            <ShareButtons path={`/find?who=${who}&need=${need}`} text={`ProPrint ${kit.title.toLowerCase()}: ${kit.needLabel.toLowerCase()}`} label="Send this kit to your boss or team" />
          </div>
        </section>
      )}
    </div>
  );
}
