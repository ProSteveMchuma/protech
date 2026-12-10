"use client";

export function PrintButton({ label = "Print or save PDF" }: { label?: string }) {
  return <button type="button" onClick={() => window.print()} className="h-12 rounded-full bg-[#ff0030] px-6 text-sm font-bold text-white">{label}</button>;
}
