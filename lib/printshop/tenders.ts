// Tender services are quoted per tender, so this file holds the offer and the planning rules, not prices.

export type TenderServiceKey = "bid" | "compliance" | "alerts" | "print";

export const tenderServices: { key: TenderServiceKey; title: string; line: string; points: string[] }[] = [
  { key: "bid", title: "Bid document preparation", line: "We read the tender document and build your full response.", points: ["Technical and financial proposals", "Forms, declarations and schedules filled in", "Method statement and work plan", "Checked against every mandatory requirement"] },
  { key: "compliance", title: "Compliance pack", line: "We help you gather and organise the papers tenders ask for.", points: ["Checklist matched to the tender", "Reminders for expiring certificates", "Guidance on KRA, CR12, permits and AGPO", "Certified copies arranged and tabbed"] },
  { key: "alerts", title: "Tender alerts", line: "We look for tenders that match your business and send them to you.", points: ["Matched to your sector and county", "Closing dates and eligibility at a glance", "Sent on WhatsApp or email", "Help deciding which ones are worth bidding"] },
  { key: "print", title: "Printing, binding and delivery", line: "Original and copies printed, bound, tabbed and delivered before the deadline.", points: ["Spiral or hard-cover binding", "Index tabs and page numbering", "Sealed and labelled envelopes", "Delivered to the tender box"] },
];

/** Documents most Kenyan public and private tenders ask for. The tender document always has the final list. */
export const tenderDocuments = [
  "Certificate of incorporation or registration",
  "CR12 (for limited companies)",
  "KRA PIN certificate",
  "Valid tax compliance certificate",
  "Single business permit",
  "AGPO certificate (youth, women, PWD), if applying",
  "Audited accounts for the last 2 to 3 years",
  "Recent bank statements",
  "Company profile",
  "CVs and certificates of key staff",
  "Reference letters or past contracts and LPOs",
  "Bid or tender security, if required",
];

/** Work back from the closing date. Days are calendar days before closing. */
export const tenderMilestones = [
  { daysBefore: 10, title: "Send us the tender and your documents" },
  { daysBefore: 7, title: "First draft of the bid ready for your review" },
  { daysBefore: 4, title: "Your changes in, signatures and stamps done" },
  { daysBefore: 2, title: "Printed, bound, tabbed and sealed" },
  { daysBefore: 1, title: "Delivered to the tender box" },
];
export const TENDER_COMFORT_DAYS = tenderMilestones[0].daysBefore;
export const TENDER_MIN_DAYS = 3;

export type TenderPlanStep = { title: string; date: Date; past: boolean };

/** Milestones dated back from the closing date, squeezed when time is short. */
export function planTender(closing: Date, today: Date) {
  const day = 86_400_000;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const close = new Date(closing.getFullYear(), closing.getMonth(), closing.getDate()).getTime();
  const daysLeft = Math.round((close - start) / day);
  const scale = daysLeft >= TENDER_COMFORT_DAYS ? 1 : Math.max(0, daysLeft) / TENDER_COMFORT_DAYS;
  const steps: TenderPlanStep[] = tenderMilestones.map((m) => {
    const offset = Math.max(m.daysBefore === 1 ? Math.min(1, daysLeft) : 0, Math.round(m.daysBefore * scale));
    const date = new Date(close - offset * day);
    return { title: m.title, date, past: date.getTime() < start };
  });
  const status = daysLeft < 0 ? "closed" : daysLeft < TENDER_MIN_DAYS ? "rush" : daysLeft < TENDER_COMFORT_DAYS ? "tight" : "comfortable";
  return { daysLeft, status, steps } as const;
}
