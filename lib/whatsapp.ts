import { business } from "./config.ts";

const fallback = "254719584549";

export function whatsappNumber() {
  const digits = (business.whatsapp || fallback).replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  return fallback;
}

export function whatsappDisplay() {
  const number = whatsappNumber();
  return `0${number.slice(3, 6)} ${number.slice(6, 9)} ${number.slice(9)}`;
}

export function whatsappHref(text?: string) {
  return whatsappHrefFor(whatsappNumber(), text);
}

export function whatsappHrefFor(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, "");
  const number = digits.startsWith("254") && digits.length === 12 ? digits : whatsappNumber();
  const base = `https://wa.me/${number}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/**
 * The message behind "Order on WhatsApp": everything we need to confirm the order without
 * asking again, so the chat starts at the price rather than at "which one?".
 */
export function whatsappOrderText(order: { title: string; summary?: string; quantity: number; totalKes: number; url: string }) {
  const lines = [
    "Hello ProPrint, I'd like to order:",
    `${order.title}`,
    order.summary ? `Spec: ${order.summary}` : "",
    `Quantity: ${order.quantity.toLocaleString("en-KE")}`,
    `Price shown: KES ${order.totalKes.toLocaleString("en-KE")}`,
    order.url,
  ];
  return lines.filter(Boolean).join("\n");
}
