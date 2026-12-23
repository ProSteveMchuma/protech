"use client";

import Link from "next/link";
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { isFestive } from "@/lib/season";

const FestiveContext = createContext(false);
const noSubscribe = () => () => {};

/** The server decides from the build date; the browser turns the theme off if that build outlives the season. */
export function FestiveProvider({ initial, children }: { initial: boolean; children: ReactNode }) {
  const festive = useSyncExternalStore(noSubscribe, () => initial && isFestive(), () => initial);
  return <FestiveContext.Provider value={festive}>{children}</FestiveContext.Provider>;
}

export function useFestive() {
  return useContext(FestiveContext);
}

export function FestiveBar({ freeDelivery }: { freeDelivery: string }) {
  return (
    <div className="relative overflow-hidden bg-[#0d3b2a] py-1.5 text-white">
      <div aria-hidden="true" className="festive-lights absolute inset-x-0 top-0 h-[3px]" />
      <p className="relative px-4 text-center text-[11px] font-medium uppercase tracking-wider md:text-xs md:tracking-widest">
        <span className="font-black text-[#ffd166]">Merry Christmas</span>
        <span className="mx-2 text-white/40">·</span>
        <span className="hidden sm:inline">Year-end gifts and 2027 diaries, branded in Nairobi · </span>
        Free delivery over <span className="font-black">{freeDelivery}</span>
        <Link href="/corporate-gifts/staff-christmas" className="ml-3 hidden font-black text-[#ffd166] underline decoration-[#ffd166]/40 decoration-2 underline-offset-2 md:inline">Shop Christmas gifts →</Link>
      </p>
    </div>
  );
}

/** A small hat on the logo mark. Generic Christmas motif, drawn here. */
export function FestiveHat() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 30" className="pointer-events-none absolute -left-[9px] -top-[13px] w-[30px] -rotate-[18deg] drop-shadow-sm">
      <path d="M5 23 C9 9 19 2 30 4 C27 8 26 13 27 19 Z" fill="#c8102e" />
      <path d="M30 4 C34 6 36 10 35 14" fill="none" stroke="#c8102e" strokeWidth="3" strokeLinecap="round" />
      <circle cx="35" cy="15.5" r="3.6" fill="#fff" />
      <rect x="2" y="20" width="28" height="7" rx="3.5" fill="#fff" />
    </svg>
  );
}

const flakes = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 3 + ((i * 7) % 5),
  delay: -((i * 13) % 11),
  duration: 8 + ((i * 5) % 7),
  drift: ((i % 5) - 2) * 14,
}));

/** Light snowfall over the hero. Decorative only: no pointer events, hidden for reduced motion. */
export function Snowfall() {
  return (
    <div aria-hidden="true" className="festive-snow pointer-events-none absolute inset-0 z-[15] overflow-hidden">
      {flakes.map((flake, i) => (
        <span
          key={i}
          className="absolute -top-3 rounded-full bg-white/90"
          style={{
            left: `${flake.left}%`,
            width: flake.size,
            height: flake.size,
            animation: `snow-fall ${flake.duration}s linear ${flake.delay}s infinite`,
            ["--drift" as string]: `${flake.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
