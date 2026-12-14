"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

const SAVED = "proprint-contact";

function savedContact() {
  try {
    return JSON.parse(localStorage.getItem(SAVED) ?? "{}") as { name?: string; phone?: string };
  } catch {
    return {};
  }
}

/**
 * For buyers who are interested but not ready to pay: leave a name and number and we follow
 * up on WhatsApp. `kind="cart"` sends the current cart with it.
 */
export function PriceRequest({ kind, slug, cta, note }: { kind: "product" | "cart"; slug?: string; cta: string; note: string }) {
  const cart = useCart();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [details, setDetails] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  function expand() {
    const contact = savedContact();
    if (!name && contact.name) setName(contact.name);
    if (!phone && contact.phone) setPhone(contact.phone);
    setOpen(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    setError("");
    const lines = kind === "cart" ? cart.lines.map((line) => ({ title: line.title, quantity: line.quantity, totalKes: line.totalKes })) : undefined;
    try {
      const response = await fetch("/api/price-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, slug, name, phone, details: details || undefined, lines, website }),
      });
      const result = (await response.json()) as { success: boolean; error?: string };
      if (!response.ok || !result.success) throw new Error(result.error || "That did not go through");
      try { localStorage.setItem(SAVED, JSON.stringify({ name, phone })); } catch {}
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not go through");
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-900">
        <p className="font-bold">Sent. We&apos;ll WhatsApp you shortly.</p>
        <p className="mt-1 text-green-800">Monday to Saturday we usually reply within the hour.</p>
      </div>
    );
  }

  if (!open) {
    return (
      <button type="button" onClick={expand} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-[#25D366] bg-white text-sm font-bold text-[#128C7E] transition hover:bg-[#25D366]/5">
        <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.2Z" /></svg>
        {cta}
      </button>
    );
  }

  const input = "mt-1 h-12 w-full rounded-xl border border-neutral-200 px-3 text-base outline-none focus:border-[#ff0030]";
  return (
    <form onSubmit={submit} className="rounded-2xl border border-neutral-200 bg-white p-4">
      <p className="text-sm font-bold text-neutral-950">{cta}</p>
      <p className="mt-0.5 text-xs text-neutral-500">{note}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-neutral-700">Your name
          <input required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={input} />
        </label>
        <label className="text-xs font-semibold text-neutral-700">WhatsApp number
          <input required inputMode="tel" placeholder="07XX XXX XXX" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={input} />
        </label>
      </div>
      <label className="mt-3 block text-xs font-semibold text-neutral-700">Quantity, size or date (optional)
        <input maxLength={600} value={details} onChange={(e) => setDetails(e.target.value)} className={input} />
      </label>
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" name="website" />
      {state === "error" && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={state === "sending"} className="mt-3 h-12 w-full rounded-xl bg-[#25D366] text-sm font-black text-white disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
