import { priceEntry } from "@/lib/printshop/pricing";

export type DiarySize = "A4" | "B5" | "A5";
export type DiaryPhoto = { src: string; bg: string };
export type DiaryStyle = { code: string; size: DiarySize; name: string; colours: string[]; photos: DiaryPhoto[] };

export const DIARY_PRODUCT_SLUG = "branded-2027-diary";

export const diaryColourHex: Record<string, string> = {
  Black: "#1c1f26",
  Blue: "#1f5fd6",
  Green: "#0f6b4f",
  Grey: "#6b7480",
  Brown: "#c0602d",
  Red: "#e0313f",
  Maroon: "#7a1f2b",
  Wooden: "#c8913f",
  Orange: "#ee7a1e",
};

const photo = (file: string, bg: string): DiaryPhoto => ({ src: `/images/diaries/${file}.jpg`, bg });

export const diarySizes: { size: DiarySize; title: string; blurb: string }[] = [
  { size: "A4", title: "A4 executive diaries", blurb: "Full-size desk diaries for managers, boards and VIP clients. Padded covers, magnetic or strap closure, ribbon marker." },
  { size: "B5", title: "B5 executive diaries", blurb: "The most popular size for staff and client gifts: fits a bag and opens flat on a desk." },
  { size: "A5", title: "A5 pocket diaries", blurb: "Compact diaries for staff packs, school leavers and conference delegates. The best value per head for big orders." },
];

export const diaryStyles: DiaryStyle[] = [
  { code: "PP-A4-01", size: "A4", name: "Curve Corner", colours: ["Black", "Blue"], photos: [photo("a4-01", "#efecf1")] },
  { code: "PP-A4-02", size: "A4", name: "Wave Stitch", colours: ["Blue", "Brown", "Black", "Red", "Grey", "Green"], photos: [photo("a4-02", "#d3d0db")] },
  { code: "PP-A4-03", size: "A4", name: "Lattice Band", colours: ["Green", "Black", "Blue"], photos: [photo("a4-03", "#d39c5a")] },
  { code: "PP-B5-01", size: "B5", name: "Classic Stripe", colours: ["Black", "Blue", "Green"], photos: [photo("b5-01", "#e7b674")] },
  { code: "PP-B5-02", size: "B5", name: "Curve Corner", colours: ["Black", "Blue"], photos: [photo("b5-02a", "#caccd5"), photo("b5-02b", "#e2e4ed")] },
  { code: "PP-B5-03", size: "B5", name: "Bamboo Wood", colours: ["Black", "Blue"], photos: [photo("b5-04", "#e3dde1")] },
  { code: "PP-B5-04", size: "B5", name: "Diagonal Pocket", colours: ["Green"], photos: [photo("b5-05", "#e5ae6c")] },
  { code: "PP-B5-05", size: "B5", name: "Briefcase Handle", colours: ["Black", "Blue"], photos: [photo("b5-06", "#fcb476")] },
  { code: "PP-B5-06", size: "B5", name: "Silver Tab", colours: ["Black", "Blue"], photos: [photo("b5-07b", "#f3ba7d")] },
  { code: "PP-B5-07", size: "B5", name: "Woodgrain Diagonal", colours: ["Grey", "Blue", "Black", "Green"], photos: [photo("b5-08", "#ebeaef"), photo("b5-07a", "#e8e7ed"), photo("b5-07c", "#e4e3e7"), photo("b5-07d", "#da9250")] },
  { code: "PP-B5-08", size: "B5", name: "Copper Line", colours: ["Black", "Blue"], photos: [photo("b5-09", "#ced1e0")] },
  { code: "PP-B5-09", size: "B5", name: "Envelope Flap", colours: ["Black", "Blue"], photos: [photo("b5-10", "#dcdfea")] },
  { code: "PP-B5-10", size: "B5", name: "Wave Stitch", colours: ["Black", "Blue"], photos: [photo("b5-11", "#d7cac9")] },
  { code: "PP-B5-11", size: "B5", name: "Lattice Band", colours: ["Grey", "Black", "Blue", "Brown", "Green"], photos: [photo("b5-lat", "#dadce9")] },
  { code: "PP-B5-12", size: "B5", name: "Woodgrain Scallop", colours: ["Wooden", "Green", "Orange", "Grey", "Blue", "Red"], photos: [photo("b5-12c", "#e1dedb"), photo("b5-12a", "#f0eff1"), photo("b5-12b", "#cec5d0"), photo("b5-12d", "#e3e6ef"), photo("b5-12e", "#d8dbe2"), photo("b5-12f", "#cdd1da")] },
  { code: "PP-A5-01", size: "A5", name: "Woodgrain Scallop", colours: ["Maroon", "Red", "Grey", "Black", "Wooden", "Green", "Orange"], photos: [photo("a5-01", "#eceef1")] },
  { code: "PP-A5-02", size: "A5", name: "Lattice Band", colours: ["Grey", "Red", "Brown", "Blue", "Green", "Black"], photos: [photo("a5-02", "#d8d5e0")] },
  { code: "PP-A5-03", size: "A5", name: "Wave Stitch", colours: ["Orange", "Red", "Green", "Blue"], photos: [photo("a5-03a", "#efe6e6"), photo("a5-03b", "#e1dde5"), photo("a5-03d", "#ece9ea"), photo("a5-03c", "#e0d7d8")] },
];

/** Branded price per diary for a size, read from the price book so the page never drifts from checkout. */
export function diaryPriceKes(size: DiarySize) {
  const variation = priceEntry(DIARY_PRODUCT_SLUG)?.variations?.find((item) => item.attrs.Size === `${size} Size`);
  return variation?.price ?? null;
}
