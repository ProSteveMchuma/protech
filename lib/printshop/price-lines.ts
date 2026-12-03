import { z } from "zod";
import { productBySlug } from "./catalog.ts";
import { quoteProduct, type PrintJob, type QuoteSpec, type Turnaround } from "./pricing.ts";

// One schema and one pricing loop for orders, quotes and offers, so every route charges
// exactly what the price book says and never what the browser sent.
export const specSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  quantity: z.number().int().positive().max(20000),
  group: z.string().max(180).optional(),
  options: z.record(z.string(), z.string().max(120)).optional(),
  attrs: z.record(z.string(), z.string().max(120)).optional(),
  turnaround: z.enum(["standard", "express", "rush"]),
  width: z.number().positive().max(100).optional(),
  height: z.number().positive().max(100).optional(),
  pages: z.number().int().positive().max(800).optional(),
  color: z.enum(["bw", "color"]).optional(),
  size: z.string().max(120).optional(),
  paper: z.string().max(120).optional(),
  cover: z.string().max(120).optional(),
  binding: z.string().max(120).optional(),
});

export const lineSchema = z.object({
  lineId: z.string().trim().min(8).max(80).optional(),
  slug: z.string(),
  quantity: z.number().int().positive(),
  spec: specSchema,
});

export type LineInput = z.infer<typeof lineSchema>;

export type PricedLine = {
  lineId?: string;
  slug: string;
  title: string;
  quantity: number;
  unitKes: number;
  totalKes: number;
  summary: string;
  spec: QuoteSpec;
  job: PrintJob;
};

export function priceLines(input: LineInput[]): { lines: PricedLine[]; subtotalKes: number } | { error: string } {
  const lines: PricedLine[] = [];
  for (const line of input) {
    const product = productBySlug(line.spec.slug);
    if (!product) return { error: "One product is no longer available" };
    const spec: QuoteSpec = { ...line.spec, slug: product.slug, quantity: line.quantity, turnaround: line.spec.turnaround as Turnaround };
    const quoted = quoteProduct(product, spec);
    if (!quoted) return { error: `${product.title} needs a custom quote` };
    lines.push({
      lineId: line.lineId,
      slug: product.slug,
      title: product.title,
      quantity: quoted.quantity,
      unitKes: Math.round(quoted.totalKes / quoted.quantity),
      totalKes: quoted.totalKes,
      summary: quoted.summary,
      spec: { ...spec, quantity: quoted.quantity, turnaround: quoted.job.turnaround },
      job: quoted.job,
    });
  }
  return { lines, subtotalKes: lines.reduce((sum, line) => sum + line.totalKes, 0) };
}

/** Order lines match a quote when they are the same products in the same quantities. */
export function sameLines(a: { slug: string; quantity: number }[], b: { slug: string; quantity: number }[]) {
  const key = (items: { slug: string; quantity: number }[]) => items.map((item) => `${item.slug}:${item.quantity}`).sort().join("|");
  return key(a) === key(b);
}
