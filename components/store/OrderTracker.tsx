import { trackingSteps, type TrackStep } from "@/lib/order-tracking";
import type { DeskStatus } from "@/lib/order-desk";

const timeFmt = new Intl.DateTimeFormat("en-KE", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi" });

/** Delivery-app style progress: green for done, red for the step we are on now. */
export function OrderTracker({ order }: { order: { status: DeskStatus; fulfillment?: "delivery" | "pickup"; statusHistory?: { status: DeskStatus; at: string }[]; createdAt: string } }) {
  const steps = trackingSteps(order);
  return (
    <ol className="relative grid gap-1" aria-label="Order progress">
      <span className="absolute bottom-6 left-[21px] top-6 w-1 rounded-full bg-neutral-200" aria-hidden="true" />
      {steps.map((step) => <Step key={step.key} step={step} />)}
    </ol>
  );
}

function Step({ step }: { step: TrackStep }) {
  const dot = step.state === "done" ? "bg-emerald-600 text-white" : step.state === "current" ? "bg-[#ff0030] text-white ring-8 ring-[#ff0030]/15" : "bg-white text-neutral-300 ring-2 ring-neutral-200";
  return (
    <li className={`relative flex gap-4 py-3 ${step.state === "todo" ? "opacity-50" : ""}`} aria-current={step.state === "current" ? "step" : undefined}>
      <span className={`relative z-10 grid size-11 shrink-0 place-items-center rounded-full text-lg font-black ${dot}`}>
        {step.state === "done" ? "✓" : step.state === "current" ? <span className="size-3 animate-pulse rounded-full bg-white" /> : null}
      </span>
      <span className="min-w-0 pt-1">
        <span className="block font-black">{step.title}</span>
        {step.state !== "done" && <span className="block text-sm text-neutral-600">{step.detail}</span>}
        {step.at && <span className="mt-0.5 block font-mono text-xs tabular-nums text-neutral-500">{timeFmt.format(new Date(step.at))}</span>}
      </span>
    </li>
  );
}
