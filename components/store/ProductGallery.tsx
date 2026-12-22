"use client";

import { useState } from "react";

/** Main photo with a row of thumbnails; used where a product has several photos (merchandise). */
export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="min-w-0 lg:sticky lg:top-24">
      {/* Plain img: image optimisation is off on this project. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[active]} alt={`${alt}, photo ${active + 1} of ${images.length}`} className="aspect-square w-full rounded-2xl bg-[#f6f4f1] object-contain" />
      {images.length > 1 && (
        <ul className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {images.map((src, index) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
                className={`block size-16 overflow-hidden rounded-xl border-2 sm:size-20 ${index === active ? "border-[#ff0030]" : "border-transparent"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="size-full bg-[#f6f4f1] object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
