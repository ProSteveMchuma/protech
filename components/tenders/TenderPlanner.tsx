"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { normalizePhone } from "@/lib/phone";
import { planTender, tenderDocuments, tenderServices, type TenderServiceKey } from "@/lib/printshop/tenders";

const schema = z.object({
  organisation: z.string().trim().min(2, "Enter the company name"),
  name: z.string().trim().min(2, "Enter the contact person"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().refine((value) => /^254\d{9}$/.test(normalizePhone(value)), "Use a Kenyan mobile, for example 0712 345 678"),
  tenderRef: z.string().trim().max(200).optional(),
  notes: z.string().max(2000).optional(),
  website: z.string().optional(),
});
type Values = z.infer<typeof schema>;

const dateFmt = new Intl.DateTimeFormat("en-KE", { weekday: "short", day: "numeric", month: "short" });
const inputClass = "h-12 w-full rounded-xl border border-neutral-200 bg-white px-3 text-base font-normal";

const statusCopy = {
  comfortable: { tone: "bg-emerald-50 text-emerald-900", text: "Good timing. Here is how we would run it." },
  tight: { tone: "bg-amber-50 text-amber-900", text: "Tight but doable. Send the tender today." },
  rush: { tone: "bg-[#fff5f6] text-[#b3001f]", text: "Very close. WhatsApp us now and we tell you straight away if we can make it." },
  closed: { tone: "bg-neutral-100 text-neutral-700", text: "That date has passed. Pick the next tender's closing date." },
} as const;

export function TenderPlanner({ whatsappBase }: { whatsappBase: string }) {
  const [closing, setClosing] = useState("");
  const [ready, setReady] = useState<number[]>([]);
  const [services, setServices] = useState<TenderServiceKey[]>(["bid", "print"]);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { organisation: "", name: "", email: "", phone: "", tenderRef: "", notes: "", website: "" } });

  const plan = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(closing)) return null;
    const [y, m, d] = closing.split("-").map(Number);
    return planTender(new Date(y, m - 1, d), new Date());
  }, [closing]);

  const toggle = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  async function onSubmit(values: Values) {
    if (services.length === 0) {
      setError("Pick at least one service");
      return;
    }
    setError("");
    const response = await fetch("/api/tenders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, phone: normalizePhone(values.phone), closingDate: closing, services, documentsReady: ready }),
    });
    if (!response.ok) {
      setError("That did not go through. Send it on WhatsApp instead and we will pick it up.");
      return;
    }
    setDone(true);
  }

  const missing = tenderDocuments.length - ready.length;
  const waText = `Hello ProPrint, I need help with a tender${closing ? ` closing ${closing}` : ""}. Services: ${tenderServices.filter((s) => services.includes(s.key)).map((s) => s.title).join(", ")}.`;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="grid gap-6">
        <section className="rounded-3xl border border-neutral-200 p-5 sm:p-6" aria-labelledby="planner-heading">
          <h3 id="planner-heading" className="text-lg font-black">1. When does the tender close?</h3>
          <label className="mt-3 grid gap-1 text-sm font-semibold">
            Closing date
            <input type="date" value={closing} onChange={(event) => setClosing(event.target.value)} className={inputClass} />
          </label>
          {plan && (
            <div className="mt-4">
              <p className={`rounded-xl px-4 py-3 text-sm font-semibold ${statusCopy[plan.status].tone}`}>
                {plan.status !== "closed" && <span className="font-mono tabular-nums">{plan.daysLeft} day{plan.daysLeft === 1 ? "" : "s"} left. </span>}
                {statusCopy[plan.status].text}
              </p>
              {plan.status !== "closed" && (
                <ol className="mt-4 grid gap-3">
                  {plan.steps.map((step, index) => (
                    <li key={step.title} className="flex gap-3">
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-neutral-900 font-mono text-xs font-bold text-white">{index + 1}</span>
                      <span className="text-sm leading-6"><b className="font-mono tabular-nums">{dateFmt.format(step.date)}</b> · {step.title}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-neutral-200 p-5 sm:p-6" aria-labelledby="docs-heading">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="docs-heading" className="text-lg font-black">2. Which documents do you have?</h3>
            <span className="font-mono text-sm font-bold tabular-nums text-[#ff0030]">{ready.length}/{tenderDocuments.length}</span>
          </div>
          <p className="mt-1 text-sm text-neutral-600">Tick what is ready. We help with the rest.</p>
          <ul className="mt-4 grid gap-2">
            {tenderDocuments.map((doc, index) => (
              <li key={doc}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-neutral-200 px-3 py-2 text-sm has-[:checked]:border-emerald-300 has-[:checked]:bg-emerald-50">
                  <input type="checkbox" className="size-5 accent-emerald-600" checked={ready.includes(index)} onChange={() => setReady((list) => toggle(list, index))} />
                  {doc}
                </label>
              </li>
            ))}
          </ul>
          {missing > 0 && ready.length > 0 && <p className="mt-3 text-sm text-neutral-600"><b className="font-mono tabular-nums">{missing}</b> still to sort. We send you a plan for each one.</p>}
        </section>
      </div>

      <section className="rounded-3xl bg-[#fff5f6] p-5 sm:p-6" aria-labelledby="quote-heading">
        <h3 id="quote-heading" className="text-lg font-black">3. Get a fixed quote</h3>
        {done ? (
          <p className="mt-4 rounded-2xl bg-emerald-50 p-5 text-sm leading-6 text-emerald-900">Request received. We reply with a fixed price and the next steps, usually the same working day. Check your email for a copy.</p>
        ) : (
          <form className="mt-4 grid gap-3" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...form.register("website")} />
            <fieldset>
              <legend className="text-sm font-semibold">What do you need?</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {tenderServices.map((service) => (
                  <label key={service.key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-semibold has-[:checked]:border-[#ff0030]">
                    <input type="checkbox" className="size-5 accent-[#ff0030]" checked={services.includes(service.key)} onChange={() => setServices((list) => toggle(list, service.key))} />
                    {service.title}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Company" error={form.formState.errors.organisation?.message}><input className={inputClass} autoComplete="organization" {...form.register("organisation")} /></Field>
            <Field label="Contact person" error={form.formState.errors.name?.message}><input className={inputClass} autoComplete="name" {...form.register("name")} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Email" error={form.formState.errors.email?.message}><input type="email" className={inputClass} autoComplete="email" {...form.register("email")} /></Field>
              <Field label="Phone" error={form.formState.errors.phone?.message}><input type="tel" className={inputClass} autoComplete="tel" placeholder="0712 345 678" {...form.register("phone")} /></Field>
            </div>
            <Field label="Tender number or title (optional)"><input className={inputClass} placeholder="e.g. ABC/T/014/2026" {...form.register("tenderRef")} /></Field>
            <Field label="Anything else? (optional)"><textarea rows={3} className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-base font-normal" {...form.register("notes")} /></Field>
            <button type="submit" disabled={form.formState.isSubmitting} className="h-12 rounded-full bg-[#ff0030] text-sm font-bold text-white disabled:opacity-60">{form.formState.isSubmitting ? "Sending…" : "Request my quote"}</button>
            <a href={`${whatsappBase}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center rounded-full border border-neutral-300 bg-white text-sm font-bold">Or send it on WhatsApp</a>
            {error && <p className="text-sm text-[#ff0030]" role="alert">{error}</p>}
            <p className="text-xs leading-5 text-neutral-500">Your closing date and document checklist are sent with the request, so we can quote accurately.</p>
          </form>
        )}
      </section>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      {children}
      {error && <span className="font-normal text-[#ff0030]">{error}</span>}
    </label>
  );
}
