"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, type ReactNode } from "react";

/** A row that swipes on phones; on wider screens arrow buttons page through it. */
export function GiftRail({ label, children }: { label: string; children: ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const page = (direction: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  };
  const arrow = "absolute top-[34%] z-10 hidden size-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-sm hover:text-[#ff0030] md:inline-flex";
  return (
    <div className="relative">
      <button type="button" aria-label={`Scroll ${label} back`} onClick={() => page(-1)} className={`${arrow} -left-4`}><ChevronLeft className="size-5" /></button>
      <ul ref={track} aria-label={label} className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-3 [scrollbar-width:none] sm:gap-4 md:mx-0 md:px-0">
        {children}
      </ul>
      <button type="button" aria-label={`Scroll ${label} forward`} onClick={() => page(1)} className={`${arrow} -right-4`}><ChevronRight className="size-5" /></button>
    </div>
  );
}
