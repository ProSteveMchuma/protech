"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Snowfall, useFestive } from "./Festive";

export type HeroSlide = {
  id: string;
  tab: string;
  eyebrow: string;
  title: string;
  body: string;
  price?: string;
  cta: { label: string; href: string };
  /** photo: full-bleed picture. showcase: product photos fanned out on a colour. browser: a website mock-up. */
  kind: "photo" | "showcase" | "browser";
  image?: string;
  images?: string[];
  background?: string;
  accent?: string;
  /** Carries the page h1. */
  primary?: boolean;
  /** Shown only while the Christmas theme is on. */
  festive?: boolean;
};

const SLIDE_MS = 6500;
const tilts = ["-7deg", "4deg", "-2deg"];

export function HeroCarousel({ slides: allSlides }: { slides: HeroSlide[] }) {
  const festive = useFestive();
  const slides = festive ? allSlides : allSlides.filter((slide) => !slide.festive);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touch = useRef<number | null>(null);
  const go = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    const vis = () => setHidden(document.visibilityState === "hidden");
    sync(); vis();
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", vis);
    return () => { media.removeEventListener("change", sync); document.removeEventListener("visibilitychange", vis); };
  }, []);

  const paused = hovered || hidden || reduced;

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="What ProPrint makes"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      onKeyDown={(event) => { if (event.key === "ArrowRight") go(index + 1); if (event.key === "ArrowLeft") go(index - 1); }}
    >
      <div
        className="relative h-[600px] overflow-hidden rounded-2xl bg-neutral-950 shadow-2xl sm:h-[420px] sm:rounded-[2rem] md:h-[480px] md:rounded-[3rem]"
        onTouchStart={(event) => { touch.current = event.touches[0].clientX; }}
        onTouchEnd={(event) => {
          if (touch.current === null) return;
          const dx = event.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        {festive && <Snowfall />}
        {slides.map((slide, i) => (
          <Slide key={slide.id} slide={slide} active={i === index} first={i === 0} position={`${i + 1} of ${slides.length}`} />
        ))}
        <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} className="absolute left-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/30 md:grid">
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" aria-label="Next slide" onClick={() => go(index + 1)} className="absolute right-4 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/30 md:grid">
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${slides.length}, minmax(0, 1fr))` }} role="tablist" aria-label="Choose a slide">
        {slides.map((slide, i) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={slide.tab}
            onClick={() => go(i)}
            className="group text-left"
          >
            <span className="block h-1 overflow-hidden rounded-full bg-neutral-200">
              {i === index ? (
                <span
                  key={`${index}-${paused}`}
                  className="block h-full origin-left rounded-full bg-[#ff0030]"
                  style={reduced ? undefined : { animation: `hero-progress ${SLIDE_MS}ms linear forwards`, animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={() => go(index + 1)}
                />
              ) : (
                <span className={`block h-full rounded-full ${i < index ? "bg-neutral-400" : ""}`} />
              )}
            </span>
            <span className={`mt-1.5 hidden truncate text-xs font-bold sm:block ${i === index ? "text-neutral-950" : "text-neutral-500 group-hover:text-neutral-800"}`}>{slide.tab}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Slide({ slide, active, first, position }: { slide: HeroSlide; active: boolean; first: boolean; position: string }) {
  const Heading = slide.primary ? "h1" : "h2";
  const dark = slide.kind !== "showcase" || !slide.background?.includes("#fff");
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${slide.tab}, ${position}`}
      aria-hidden={!active}
      className={`absolute inset-0 transition-opacity duration-700 ${active ? "z-10 opacity-100" : "pointer-events-none opacity-0"}`}
      style={slide.background ? { background: slide.background } : undefined}
    >
      {slide.kind === "photo" && slide.image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slide.image} alt="" loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : "auto"} className={`absolute inset-0 size-full object-cover ${active ? "hero-zoom" : ""}`} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/20 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/40 sm:to-transparent" />
        </>
      )}

      {slide.kind === "showcase" && slide.images && (
        <div className="absolute inset-x-0 top-0 flex h-[52%] items-center justify-center gap-0 sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:w-[55%] sm:pr-10 md:pr-20">
          {slide.images.slice(0, 3).map((src, i) => (
            <div
              key={src}
              className={`${active ? "hero-float" : ""} relative -mx-3 w-[34%] overflow-hidden rounded-2xl bg-white shadow-2xl ring-4 ring-white sm:-mx-4 sm:w-[30%] ${i === 1 ? "z-10 sm:w-[34%]" : "mt-8"}`}
              style={{ "--tilt": tilts[i], animationDelay: `${150 + i * 120}ms`, transform: `rotate(${tilts[i]})` } as CSSProperties}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
            </div>
          ))}
        </div>
      )}

      {slide.kind === "browser" && (
        <div className="absolute inset-x-6 top-5 h-[40%] sm:inset-x-auto sm:inset-y-0 sm:right-10 sm:top-auto sm:my-auto sm:h-[70%] sm:w-[44%] md:right-20">
          <div className={`${active ? "hero-float" : ""} flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`} style={{ "--tilt": "0deg", animationDelay: "150ms" } as CSSProperties}>
            <div className="flex items-center gap-1.5 border-b border-neutral-100 px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-3 flex-1 truncate rounded-md bg-neutral-100 px-3 py-1 font-mono text-[10px] text-neutral-500">yourbusiness.co.ke</span>
            </div>
            <div className="grid flex-1 grid-cols-[1.2fr_1fr] gap-3 p-4">
              <div className="space-y-2">
                <div className="h-3 w-3/4 rounded bg-neutral-900" />
                <div className="h-2 w-full rounded bg-neutral-200" />
                <div className="h-2 w-5/6 rounded bg-neutral-200" />
                <div className="mt-3 h-7 w-28 rounded-lg bg-[#ff0030]" />
              </div>
              <div className="rounded-xl bg-gradient-to-br from-[#ffe1e6] to-[#ffd0a8]" />
              <div className="col-span-2 grid grid-cols-3 gap-2">
                {[0, 1, 2].map((n) => <div key={n} className="h-12 rounded-lg bg-neutral-100 sm:h-16" />)}
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-[11px] font-bold text-green-800">
                <span>M-Pesa checkout</span><span className="font-mono">Paid ✓</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`relative z-10 flex h-full flex-col justify-end px-5 pb-6 sm:max-w-[52%] sm:justify-center sm:px-10 sm:pb-8 md:px-16 ${dark ? "text-white" : "text-neutral-950"}`}>
        {/* Every slide's words are in the HTML so search engines see each offer and its link; only the active one animates. */}
        <div key={active ? "on" : "off"} className="contents">
            <span className="hero-rise mb-4 w-fit rounded-lg px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-white" style={{ background: slide.accent ?? "#ff0030" }}>{slide.eyebrow}</span>
            <Heading className="hero-rise font-display text-[2.1rem] font-medium leading-[0.98] tracking-tight sm:text-5xl md:text-6xl" style={{ animationDelay: "80ms" }}>{slide.title}</Heading>
            <p className={`hero-rise mt-4 max-w-md text-sm font-medium leading-relaxed sm:text-lg ${dark ? "text-white/80" : "text-neutral-700"}`} style={{ animationDelay: "160ms" }}>{slide.body}</p>
            <div className="hero-rise mt-6 flex flex-wrap items-center gap-4" style={{ animationDelay: "240ms" }}>
              <Link href={slide.cta.href} tabIndex={active ? 0 : -1} className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-7 text-xs font-black uppercase tracking-widest ${dark ? "bg-white text-neutral-950" : "bg-neutral-950 text-white"}`}>
                {slide.cta.label} <span aria-hidden="true">→</span>
              </Link>
              {slide.price && <span className={`font-mono text-sm font-bold tabular-nums ${dark ? "text-white" : "text-neutral-950"}`}>{slide.price}</span>}
            </div>
        </div>
      </div>
    </div>
  );
}
