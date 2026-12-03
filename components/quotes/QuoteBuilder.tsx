"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCart } from "@/components/store/CartProvider";
import { OFFER_HOLD_HOURS, OFFER_MAX_ROUNDS, OFFER_MIN_SUBTOTAL_KES, QUOTE_VALID_DAYS } from "@/lib/printshop/negotiation";
import { formatKes } from "@/lib/printshop/pricing";

const schema = z.object({
  organisation: z.string().trim().min(2, "Enter the organisation or business name"),
  name: z.string().trim().min(2, "Enter the contact person"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().min(9, "Enter a Kenyan mobile number"),
  kraPin: z.string().trim().regex(/^([A-Za-z]\d{9}[A-Za-z])?$/, "KRA PIN looks like A123456789B").optional(),
  notes: z.string().max(1000).optional(),
  website: z.string().optional(),
});
type Values = z.infer<typeof schema>;

type Message = { from: "bot" | "you"; text: string };
type Reply = { decision: "not_eligible" | "accept" | "counter" | "final"; priceKes: number; message: string; extras: string[] };

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.length === 9) return `254${digits}`;
  return digits;
}

const inputClass = "h-12 w-full rounded-xl border border-neutral-200 px-3 text-base font-normal";

export function QuoteBuilder() {
  const cart = useCart();
  const router = useRouter();
  const [mode, setMode] = useState<"closed" | "quote" | "offer">("closed");
  const [messages, setMessages] = useState<Message[]>([]);
  const [offer, setOffer] = useState("");
  const [round, setRound] = useState(1);
  const [offers, setOffers] = useState<number[]>([]);
  const [counter, setCounter] = useState<Reply | null>(null);
  const [agreed, setAgreed] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { organisation: "", name: "", email: "", phone: "", kraPin: "", notes: "", website: "" } });

  const eligible = cart.subtotal >= OFFER_MIN_SUBTOTAL_KES;
  const lines = cart.lines.map((line) => ({
    lineId: line.lineId,
    slug: line.slug,
    quantity: line.quantity,
    spec: line.spec ?? { slug: line.slug, quantity: line.quantity, turnaround: "standard" as const },
  }));

  function open(next: "quote" | "offer") {
    setMode(next);
    setError("");
    if (next === "offer" && messages.length === 0) {
      setMessages([{ from: "bot", text: `Hi, I'm the ProPrint pricing desk. Your order comes to ${formatKes(cart.subtotal)}. What price would work for you?` }]);
    }
    requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  async function sendOffer() {
    const value = Math.round(Number(offer.replace(/[^\d.]/g, "")));
    if (!value) {
      setError("Enter your offer in shillings, for example 45000");
      return;
    }
    setBusy(true);
    setError("");
    setMessages((current) => [...current, { from: "you", text: formatKes(value) }]);
    setOffer("");
    try {
      const response = await fetch("/api/quotes/offer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines, offerKes: value, round }) });
      const reply = (await response.json()) as Reply & { error?: string };
      if (!response.ok) throw new Error(reply.error || "The offer did not go through");
      setOffers((current) => [...current, value]);
      setMessages((current) => [...current, { from: "bot", text: reply.message }]);
      setRound((current) => Math.min(current + 1, OFFER_MAX_ROUNDS));
      if (reply.decision === "accept") {
        setAgreed(reply.priceKes);
        setCounter(null);
      } else if (reply.decision === "counter" || reply.decision === "final") {
        setCounter(reply);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function takeCounter() {
    if (!counter) return;
    setMessages((current) => [...current, { from: "you", text: `Deal at ${formatKes(counter.priceKes)}` }, { from: "bot", text: `Done. Add your details and I'll issue the quote at ${formatKes(counter.priceKes)}, held for ${OFFER_HOLD_HOURS} hours.` }]);
    setAgreed(counter.priceKes);
    setCounter(null);
  }

  async function onSubmit(values: Values) {
    const phone = normalizePhone(values.phone);
    if (!/^254\d{9}$/.test(phone)) {
      form.setError("phone", { message: "Use a Kenyan mobile, for example 0712 345 678" });
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, phone, kraPin: values.kraPin?.toUpperCase() ?? "", lines, agreedKes: mode === "offer" && agreed !== null ? agreed : undefined, offers: mode === "offer" ? offers : undefined }),
      });
      const payload = (await response.json()) as { id?: string; error?: string };
      if (!response.ok || !payload.id) throw new Error(payload.error || "The quote did not save");
      if (payload.id === "received") return;
      router.push(`/quote/${payload.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const showDetails = mode === "quote" || (mode === "offer" && agreed !== null);
  const outOfRounds = mode === "offer" && counter?.decision === "final";

  return (
    <div className="mt-4 grid gap-2">
      <button type="button" onClick={() => open("quote")} className="h-12 rounded-full border border-neutral-300 text-sm font-bold">Get a formal quotation</button>
      {eligible && (
        <button type="button" onClick={() => open("offer")} className="h-12 rounded-full border border-[#ff0030] text-sm font-bold text-[#ff0030]">Make an offer</button>
      )}
      {!eligible && <p className="text-xs leading-5 text-neutral-500">Ordering {formatKes(OFFER_MIN_SUBTOTAL_KES)} or more? You can make us an offer.</p>}

      {mode !== "closed" && (
        <div ref={panel} className="mt-3 scroll-mt-28 rounded-2xl border border-neutral-200 bg-white p-4 text-left">
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold">{mode === "offer" ? "Make an offer" : "Quotation details"}</p>
            <button type="button" onClick={() => setMode("closed")} className="-mr-2 -mt-2 grid size-11 place-items-center text-neutral-400" aria-label="Close">×</button>
          </div>

          {mode === "offer" && (
            <>
              <ol className="mt-3 grid max-h-80 gap-2 overflow-y-auto text-sm" aria-live="polite">
                {messages.map((message, index) => (
                  <li key={index} className={message.from === "bot" ? "mr-8 rounded-2xl rounded-tl-sm bg-neutral-100 px-3 py-2" : "ml-8 justify-self-end rounded-2xl rounded-tr-sm bg-[#ff0030] px-3 py-2 font-mono tabular-nums text-white"}>
                    {message.text}
                  </li>
                ))}
              </ol>
              {counter && agreed === null && (
                <button type="button" onClick={takeCounter} className="mt-3 h-12 w-full rounded-full bg-[#ff0030] text-sm font-bold text-white">Accept {formatKes(counter.priceKes)}</button>
              )}
              {agreed === null && !outOfRounds && (
                <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); void sendOffer(); }}>
                  <label className="sr-only" htmlFor="offer-amount">Your offer in KES</label>
                  <input id="offer-amount" inputMode="numeric" value={offer} onChange={(event) => setOffer(event.target.value)} placeholder="Your price, KES" className={`${inputClass} font-mono tabular-nums`} />
                  <button type="submit" disabled={busy} className="h-12 shrink-0 rounded-full bg-neutral-900 px-5 text-sm font-bold text-white disabled:opacity-60">Send</button>
                </form>
              )}
              {agreed !== null && <p className="mt-3 rounded-lg bg-[#fff5f6] px-3 py-2 text-sm">Agreed price <span className="font-mono font-bold tabular-nums">{formatKes(agreed)}</span>, held for {OFFER_HOLD_HOURS} hours once the quote is issued.</p>}
            </>
          )}

          {showDetails && (
            <form className="mt-4 grid gap-3" onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...form.register("website")} />
              <Field label="Organisation" error={form.formState.errors.organisation?.message}><input className={inputClass} autoComplete="organization" {...form.register("organisation")} /></Field>
              <Field label="Contact person" error={form.formState.errors.name?.message}><input className={inputClass} autoComplete="name" {...form.register("name")} /></Field>
              <Field label="Email" error={form.formState.errors.email?.message}><input className={inputClass} type="email" autoComplete="email" {...form.register("email")} /></Field>
              <Field label="Phone" error={form.formState.errors.phone?.message}><input className={inputClass} type="tel" autoComplete="tel" placeholder="0712 345 678" {...form.register("phone")} /></Field>
              <Field label="KRA PIN (optional)" error={form.formState.errors.kraPin?.message}><input className={`${inputClass} font-mono uppercase`} {...form.register("kraPin")} /></Field>
              <button type="submit" disabled={busy} className="h-12 rounded-full bg-[#ff0030] text-sm font-bold text-white disabled:opacity-60">{busy ? "Preparing…" : "Create quotation"}</button>
              <p className="text-xs leading-5 text-neutral-500">You get a printable quote with a number, valid {mode === "offer" ? `${OFFER_HOLD_HOURS} hours` : `${QUOTE_VALID_DAYS} days`}, and a copy by email.</p>
            </form>
          )}
          {error && <p className="mt-3 text-sm text-[#ff0030]" role="alert">{error}</p>}
        </div>
      )}
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-sm font-medium">
      {label}
      {children}
      {error && <span className="font-normal text-[#ff0030]">{error}</span>}
    </label>
  );
}
