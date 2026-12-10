"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const inputClass = "h-12 w-full rounded-xl border border-neutral-200 bg-white px-3 text-base";

export function TrackForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mpesaCode: code, phone }) });
    const payload = (await response.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!response.ok || !payload.id) {
      setError(payload.error || "We could not find that order.");
      setBusy(false);
      return;
    }
    router.push(`/orders/${payload.id}`);
  }

  return (
    <form onSubmit={submit} className="grid gap-3" noValidate>
      <label className="grid gap-1 text-sm font-semibold">
        M-Pesa code
        <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} className={`${inputClass} font-mono uppercase tracking-widest`} placeholder="e.g. SLK4H7XYZ2" autoComplete="off" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Phone number you ordered with
        <input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" className={inputClass} placeholder="0712 345 678" autoComplete="tel" />
      </label>
      <button type="submit" disabled={busy} className="h-12 rounded-full bg-[#ff0030] text-sm font-bold text-white disabled:opacity-60">{busy ? "Finding your order…" : "Track my order"}</button>
      {error && <p className="text-sm text-[#ff0030]" role="alert">{error}</p>}
    </form>
  );
}
