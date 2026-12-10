import type { Metadata } from "next";
import { OrderForm } from "@/components/store/OrderForm";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Choose delivery or collection at Karen Green, Langata Road, then pay by M-Pesa Paybill.",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function OrderPage() {
  let prefill: { name?: string; email?: string; phone?: string; address?: string; county?: string } | undefined;
  try {
    const { currentShopUser } = await import("@/lib/shop-session");
    const user = await currentShopUser();
    // Signed-in customers get their saved details filled in; everyone else sees an empty form.
    if (user) prefill = { name: user.name === "User" ? "" : user.name, email: user.email, phone: user.phone.startsWith("254") ? `0${user.phone.slice(3)}` : user.phone, address: user.address, county: user.county };
  } catch {
    prefill = undefined;
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-6 lg:py-14">
      <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Secure checkout</h1>
      <OrderForm prefill={prefill} />
    </div>
  );
}
