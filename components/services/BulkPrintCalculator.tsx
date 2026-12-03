"use client";

import { useState } from "react";
import { DEPOSIT_FROM_KES, DEPOSIT_PERCENT, finishing, quoteBulkPrint, type Finishing, type PrintColour } from "@/lib/printshop/services";
import { formatKes } from "@/lib/printshop/pricing";

// Counts pages in the browser so the file never leaves the customer's phone until they order.
// "/Count n" on the page tree is the reliable signal; "/Type /Page" objects cover older PDFs.
async function countPdfPages(file: File) {
  const text = new TextDecoder("latin1").decode(await file.arrayBuffer());
  const counts = [...text.matchAll(/\/Count\s+(\d+)/g)].map((match) => Number(match[1]));
  const objects = (text.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
  return Math.max(objects, ...counts, 0);
}

const fieldClass = "mt-1 h-12 w-full rounded-xl border border-neutral-200 bg-white px-3 text-base focus:border-[#ff0030] focus:outline-none";

export function BulkPrintCalculator({ whatsappBase }: { whatsappBase: string }) {
  const [pages, setPages] = useState(50);
  const [copies, setCopies] = useState(10);
  const [colour, setColour] = useState<PrintColour>("bw");
  const [duplex, setDuplex] = useState(true);
  const [finish, setFinish] = useState<Finishing>("staple");
  const [fileNote, setFileNote] = useState<string | null>(null);
  const quote = quoteBulkPrint({ pages, copies, colour, duplex, finish });

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setFileNote("Choose a PDF, or type the page count below.");
      return;
    }
    const count = await countPdfPages(file);
    if (count > 0) {
      setPages(count);
      setFileNote(`${file.name}: ${count} page${count === 1 ? "" : "s"} counted. Check it matches your document.`);
    } else {
      setFileNote(`We couldn't count the pages in ${file.name}. Type the number below.`);
    }
  }

  const message = [
    "Hello ProPrint, I'd like bulk printing:",
    `${pages} pages x ${copies} copies, ${colour === "bw" ? "black and white" : "colour"}, ${duplex ? "double-sided" : "single-sided"}, ${finishing[finish].label.toLowerCase()}.`,
    `Website price: ${formatKes(quote.totalKes)}. I'll send the PDF here.`,
  ].join("\n");

  return (
    <div className="grid gap-6 rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-center hover:border-[#ff0030]">
          <span className="text-sm font-black text-neutral-950">Drop in your PDF to count the pages</span>
          <span className="mt-1 text-xs text-neutral-500">Counted on your device. Nothing is uploaded yet.</span>
          <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(event) => onFile(event.target.files?.[0])} />
        </label>
        {fileNote && <p className="mt-2 text-xs text-neutral-600" role="status">{fileNote}</p>}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">Pages in document
            <input type="number" inputMode="numeric" min={1} value={pages} onChange={(event) => setPages(Math.max(1, Number(event.target.value) || 1))} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">Copies
            <input type="number" inputMode="numeric" min={1} value={copies} onChange={(event) => setCopies(Math.max(1, Number(event.target.value) || 1))} className={fieldClass} />
          </label>
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">Print</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {(["bw", "colour"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={colour === value} onClick={() => setColour(value)} className={`h-12 rounded-xl border text-sm font-bold ${colour === value ? "border-[#ff0030] bg-[#fff5f6] text-[#ff0030]" : "border-neutral-200"}`}>
                {value === "bw" ? "Black and white" : "Colour"}
              </button>
            ))}
            {[true, false].map((value) => (
              <button key={String(value)} type="button" aria-pressed={duplex === value} onClick={() => setDuplex(value)} className={`h-12 rounded-xl border text-sm font-bold ${duplex === value ? "border-[#ff0030] bg-[#fff5f6] text-[#ff0030]" : "border-neutral-200"}`}>
                {value ? "Double-sided" : "Single-sided"}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="mt-4 block text-sm font-semibold">Finishing (per copy)
          <select value={finish} onChange={(event) => setFinish(event.target.value as Finishing)} className={fieldClass}>
            {(Object.keys(finishing) as Finishing[]).map((key) => (
              <option key={key} value={key}>{finishing[key].label}{finishing[key].perCopyKes ? ` (+${formatKes(finishing[key].perCopyKes)})` : ""}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col rounded-2xl bg-neutral-950 p-5 text-white sm:p-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#ff6b84]">Your price</p>
        <p className="mt-2 font-mono text-4xl font-bold tabular-nums" aria-live="polite">{formatKes(quote.totalKes)}</p>
        <dl className="mt-4 space-y-2 text-sm text-neutral-300">
          <div className="flex justify-between gap-3"><dt>Printed sides</dt><dd className="font-mono tabular-nums">{quote.sides.toLocaleString("en-KE")}</dd></div>
          <div className="flex justify-between gap-3"><dt>Sheets of paper</dt><dd className="font-mono tabular-nums">{quote.sheets.toLocaleString("en-KE")}</dd></div>
          <div className="flex justify-between gap-3"><dt>Rate per side</dt><dd className="font-mono tabular-nums">{formatKes(quote.rate)}</dd></div>
          <div className="flex justify-between gap-3"><dt>Printing</dt><dd className="font-mono tabular-nums">{formatKes(quote.printingKes)}</dd></div>
          {quote.finishingKes > 0 && <div className="flex justify-between gap-3"><dt>Finishing</dt><dd className="font-mono tabular-nums">{formatKes(quote.finishingKes)}</dd></div>}
        </dl>
        {quote.next && (
          <p className="mt-4 rounded-xl bg-white/10 p-3 text-xs leading-5 text-neutral-200">
            Print {quote.next.sidesToGo.toLocaleString("en-KE")} more side{quote.next.sidesToGo === 1 ? "" : "s"} and every side drops to {formatKes(quote.next.tier[colour])}.
          </p>
        )}
        <a href={`${whatsappBase}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex h-12 items-center justify-center rounded-2xl bg-[#ff0030] px-6 text-xs font-black uppercase tracking-widest text-white sm:mt-6">
          Send my PDF on WhatsApp
        </a>
        <p className="mt-3 text-[11px] text-neutral-400">Clean A4 originals. Ready in 1 to 3 working days. Orders over {formatKes(DEPOSIT_FROM_KES)} start with a {DEPOSIT_PERCENT}% deposit.</p>
      </div>
    </div>
  );
}
