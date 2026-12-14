"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * Share a page by WhatsApp, Facebook or a copied link. Most Kenyan buyers forward links on
 * WhatsApp to whoever approves the purchase, so WhatsApp comes first.
 * `path` is a site path; the full URL is built in the browser so previews and dev both work.
 */
export function ShareButtons({ path, text, label = "Share", compact = false }: { path: string; text: string; label?: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "https://www.proinnovationtech.co.ke");
  const canShare = useSyncExternalStore(noop, () => typeof navigator.share === "function", () => false);
  const url = `${origin}${path}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const btn = "inline-flex h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-bold text-neutral-800 transition hover:border-red-200 hover:text-[#ff0030]";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact && <span className="mr-1 text-xs font-bold uppercase tracking-widest text-neutral-500">{label}</span>}
      <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btn} border-[#25D366]/40 text-[#128C7E]`} aria-label="Share on WhatsApp">
        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.2Z" /></svg>
        WhatsApp
      </a>
      <a href={fb} target="_blank" rel="noopener noreferrer" className={btn} aria-label="Share on Facebook">Facebook</a>
      <button type="button" onClick={copy} className={btn} aria-label="Copy link">
        {copied ? <Check className="size-4 text-green-600" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </button>
      {canShare && (
        <button type="button" onClick={() => navigator.share({ title: text, text, url }).catch(() => {})} className={btn} aria-label="More ways to share">
          <Share2 className="size-4" aria-hidden="true" />
          More
        </button>
      )}
    </div>
  );
}
