import type { Metadata } from "next";
import { getSettings, paymentAvailability } from "@/lib/settings";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const s = await getSettings();
  return (
    <div className="pt-[84px]">
      <div className="container-lux py-14 md:py-20">
        <p className="eyebrow">Secure checkout</p>
        <h1 className="mb-12 mt-4 font-display text-5xl md:text-6xl">Checkout</h1>
        <CheckoutForm methods={paymentAvailability(s)} bankDetails={s.payments.bankDetails} areas={s.shipping.areas.map(a => a.name)} restrict={s.shipping.restrictToAreas} />
      </div>
    </div>
  );
}
