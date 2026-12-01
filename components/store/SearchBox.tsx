"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

type Suggestion = { slug: string; title: string; category: string; href: string; image: string; price: string; detail: string };
type Response = { products: Suggestion[]; total: number; corrected: string | null; categories: { href: string; label: string }[]; pages: { href: string; label: string }[] };

// Kept here, not imported from lib/printshop/search, so the catalogue stays out of the browser bundle.
const popularSearches = ["Business cards", "Roll-up banner", "T-shirts", "Executive gift sets", "Power banks", "Thermal flasks", "2027 diaries", "Stickers"];

const RECENT_KEY = "proprint:recent-searches";

function readRecent(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string").slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecent(query: string) {
  try {
    const next = [query, ...readRecent().filter((item) => item.toLowerCase() !== query.toLowerCase())].slice(0, 5);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Private browsing or storage disabled: recent searches are a convenience only.
  }
}

export function SearchBox({ placeholder, className = "" }: { placeholder: string; className?: string }) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Response | null>(null);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setData(null);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal })
        .then((response) => response.json() as Promise<Response>)
        .then((next) => {
          setData(next);
          setActive(-1);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 120);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  const links = data ? [...data.products.map((item) => item.href), ...data.categories.map((item) => item.href), ...data.pages.map((item) => item.href)] : [];

  function go(href: string, term = query.trim()) {
    if (term) saveRecent(term);
    setOpen(false);
    router.push(href);
  }

  function submit(term: string) {
    const value = term.trim();
    if (!value) return;
    go(`/shop?q=${encodeURIComponent(value)}`, value);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, links.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, -1));
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Enter" && active >= 0 && links[active]) {
      event.preventDefault();
      go(links[active]);
    }
  }

  const term = query.trim();
  const showEmpty = open && !term;
  const showResults = open && term && data;
  let index = -1;
  const optionClass = (i: number) => `flex items-center gap-3 px-4 py-2.5 ${i === active ? "bg-[#fff5f6]" : "hover:bg-neutral-50"}`;

  return (
    <form
      ref={rootRef}
      action="/shop"
      role="search"
      className={`relative ${className}`}
      onSubmit={(event) => {
        event.preventDefault();
        submit(query);
      }}
    >
      <label className="relative block">
        <span className="sr-only">Search products</span>
        <svg className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" /></svg>
        <input
          name="q"
          value={query}
          autoComplete="off"
          enterKeyHint="search"
          role="combobox"
          aria-expanded={Boolean(showEmpty || showResults)}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          placeholder={placeholder}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setRecent(readRecent());
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="h-11 w-full rounded-full border border-neutral-200 bg-neutral-50 pl-11 pr-10 text-base outline-none focus:border-[#ff0030] focus:bg-white md:text-sm"
        />
        {query && (
          <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-neutral-400 hover:text-neutral-700">
            <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}
      </label>

      {(showEmpty || showResults) && (
        <div id={listId} role="listbox" className="absolute left-0 right-0 z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-neutral-100 bg-white py-2 text-left shadow-xl">
          {showEmpty && (
            <div className="px-4 py-2">
              {recent.length > 0 && (
                <>
                  <p className="text-[11px] font-black uppercase tracking-widest text-neutral-400">Recent</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {recent.map((item) => (
                      <button key={item} type="button" onClick={() => setQuery(item)} className="rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-bold text-neutral-700 hover:border-[#ff0030]">{item}</button>
                    ))}
                  </div>
                </>
              )}
              <p className={`text-[11px] font-black uppercase tracking-widest text-neutral-400 ${recent.length ? "mt-4" : ""}`}>Popular</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {popularSearches.map((item) => (
                  <button key={item} type="button" onClick={() => setQuery(item)} className="rounded-full bg-neutral-50 px-3 py-1.5 text-xs font-bold text-neutral-700 hover:bg-[#fff5f6] hover:text-[#ff0030]">{item}</button>
                ))}
              </div>
            </div>
          )}

          {showResults && data && (
            <>
              {data.corrected && <p className="px-4 pb-2 pt-1 text-xs text-neutral-500">Showing results for <b className="text-neutral-900">{data.corrected}</b></p>}
              {data.products.length === 0 && data.categories.length === 0 && data.pages.length === 0 ? (
                <p className="px-4 py-3 text-sm text-neutral-600">No match for “{term}”. Try another word, or ask us on WhatsApp.</p>
              ) : null}
              {data.products.map((item) => {
                index += 1;
                const i = index;
                return (
                  <Link key={item.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active} href={item.href} onClick={() => term && saveRecent(term)} className={optionClass(i)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt="" className="size-11 shrink-0 rounded-lg bg-neutral-50 object-contain" loading="lazy" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-neutral-950">{item.title}</span>
                      <span className="block truncate text-xs text-neutral-500">{item.category}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-mono text-xs font-bold tabular-nums text-[#ff0030]">{item.price}</span>
                      <span className="block text-[10px] text-neutral-400">{item.detail}</span>
                    </span>
                  </Link>
                );
              })}
              {(data.categories.length > 0 || data.pages.length > 0) && (
                <div className="mt-1 border-t border-neutral-100 pt-1">
                  {[...data.categories, ...data.pages].map((item) => {
                    index += 1;
                    const i = index;
                    return (
                      <Link key={item.href} id={`${listId}-${i}`} role="option" aria-selected={i === active} href={item.href} onClick={() => term && saveRecent(term)} className={`${optionClass(i)} text-sm font-bold text-neutral-700`}>
                        <svg className="size-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
              {data.total > data.products.length && (
                <button type="submit" className="mt-1 block w-full border-t border-neutral-100 px-4 pb-1 pt-3 text-left text-xs font-black uppercase tracking-widest text-[#ff0030]">
                  See all {data.total} results
                </button>
              )}
            </>
          )}
          {open && term && !data && loading && <p className="px-4 py-3 text-sm text-neutral-500">Searching…</p>}
        </div>
      )}
    </form>
  );
}
