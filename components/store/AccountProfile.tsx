"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { counties } from "@/lib/printshop/content";

type Profile = { name: string; phone: string; company?: string; address?: string; county?: string };
const field = "h-11 rounded-xl border border-neutral-200 bg-white px-3 font-normal";

/** Saved details fill the checkout form, so a repeat order is a few taps. */
export function AccountProfile(profile: Profile) {
  const router = useRouter();
  const [values, setValues] = useState({
    name: profile.name === "User" ? "" : profile.name,
    phone: profile.phone.startsWith("254") && profile.phone.length === 12 ? `0${profile.phone.slice(3)}` : profile.phone,
    company: profile.company ?? "",
    address: profile.address ?? "",
    county: profile.county ?? "Nairobi",
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof values) => (event: { target: { value: string } }) => setValues((current) => ({ ...current, [key]: event.target.value }));

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    const response = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error || "The profile did not save.");
      return;
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <form className="grid gap-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-neutral-100 sm:p-6" onSubmit={onSubmit}>
      <div>
        <h2 className="text-lg font-black">Your details</h2>
        <p className="text-sm text-neutral-500">Used to fill in checkout for you.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">Name<input value={values.name} onChange={set("name")} required minLength={2} className={field} autoComplete="name" /></label>
        <label className="grid gap-1 text-sm font-semibold">Phone<input value={values.phone} onChange={set("phone")} inputMode="tel" placeholder="0712 345 678" className={field} autoComplete="tel" /></label>
      </div>
      <label className="grid gap-1 text-sm font-semibold">Company or organisation (optional)<input value={values.company} onChange={set("company")} className={field} autoComplete="organization" /></label>
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
        <label className="grid gap-1 text-sm font-semibold">Delivery address<input value={values.address} onChange={set("address")} placeholder="Building, street, area" className={field} autoComplete="street-address" /></label>
        <label className="grid gap-1 text-sm font-semibold">County<select value={values.county} onChange={set("county")} className={field}>{counties.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      {error ? <p className="text-sm text-[#ff0030]" role="alert">{error}</p> : null}
      {saved ? <p className="text-sm text-emerald-700">Saved. Checkout will use these details.</p> : null}
      <button type="submit" disabled={busy} className="inline-flex h-12 items-center justify-center rounded-2xl bg-neutral-950 px-4 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Saving…" : "Save details"}</button>
    </form>
  );
}
