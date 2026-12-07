"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function OrderActions({ number, token, canCancel, canPay, method }: { number: string; token: string; canCancel: boolean; canPay: boolean; method: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"" | "cancel" | "pay">("");
  const [error, setError] = useState("");
  const call = async (action: "cancel" | "pay") => {
    if (action === "cancel" && !confirm("Cancel this order?")) return;
    setBusy(action); setError("");
    const res = await fetch(`/api/orders/${number}/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
    const d = await res.json().catch(() => ({}));
    setBusy("");
    if (!res.ok) return setError(d.error || "Please try again");
    if (d.redirect) window.location.href = d.redirect; else router.refresh();
  };
  if (!canCancel && !canPay) return null;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        {canPay && <Button variant="gold" onClick={() => call("pay")} disabled={!!busy}>{busy === "pay" ? "Redirecting..." : `Pay now with ${method === "stripe" ? "card" : "PayPal"}`}</Button>}
        {canCancel && <Button variant="outline" onClick={() => call("cancel")} disabled={!!busy}>{busy === "cancel" ? "Cancelling..." : "Cancel order"}</Button>}
      </div>
      {error && <p className="text-sm text-[#b3362f]">{error}</p>}
    </div>
  );
}
