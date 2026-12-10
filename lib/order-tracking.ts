import type { DeskStatus } from "./order-desk.ts";

export type TrackStepState = "done" | "current" | "todo";
export type TrackStep = { key: DeskStatus; title: string; detail: string; at?: string; state: TrackStepState };

type Trackable = { status: DeskStatus; fulfillment?: "delivery" | "pickup"; statusHistory?: { status: DeskStatus; at: string }[]; createdAt: string };

/**
 * The customer-facing journey of an order, like a delivery app: each step is done, current or still
 * to come, with the time it happened. Delivery and collection orders share the first three steps.
 */
export function trackingSteps(order: Trackable): TrackStep[] {
  const pickup = order.fulfillment === "pickup";
  const plan: { key: DeskStatus; title: string; detail: string }[] = [
    { key: "received", title: "Order placed", detail: "We are matching your M-Pesa payment." },
    { key: "confirmed", title: "Payment confirmed", detail: "We check your artwork before printing." },
    { key: "printing", title: "Printing", detail: "Your job is on the press in Nairobi." },
    pickup
      ? { key: "ready", title: "Ready to collect", detail: "Packed and waiting at Karen Green, Langata Road." }
      : { key: "dispatched", title: "Out for delivery", detail: "Packed and on its way to you." },
    { key: "delivered", title: pickup ? "Collected" : "Delivered", detail: pickup ? "Collected. Thank you." : "Delivered. Thank you." },
  ];
  const reached = plan.findIndex((step) => step.key === order.status);
  // A cancelled order keeps the steps it reached; nothing is shown as current.
  const lastDone = order.status === "cancelled" ? Math.max(0, ...plan.map((step, index) => ((order.statusHistory ?? []).some((h) => h.status === step.key) ? index : 0))) : reached;
  const times = new Map<DeskStatus, string>();
  for (const entry of order.statusHistory ?? []) if (!times.has(entry.status)) times.set(entry.status, entry.at);
  if (!times.has("received")) times.set("received", order.createdAt);
  const final = order.status === "delivered";
  return plan.map((step, index) => ({
    ...step,
    at: index <= lastDone ? times.get(step.key) : undefined,
    state: index < lastDone || (final && index === lastDone) || (order.status === "cancelled" && index <= lastDone) ? "done" : index === lastDone ? "current" : "todo",
  }));
}

/** Short reference customers can read out on the phone. */
export function orderReference(id: string) {
  return `PP-${id.slice(0, 8).toUpperCase()}`;
}

export function trackingFinished(status: DeskStatus) {
  return status === "delivered" || status === "cancelled";
}
