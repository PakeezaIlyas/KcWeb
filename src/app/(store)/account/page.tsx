"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import { Button } from "@/components/ui/Button";

type Saved = { number: string; token: string; at: number };

export default function AccountPage() {
  const router = useRouter();
  const [mine, setMine] = useState<Saved[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { try { setMine(JSON.parse(localStorage.getItem("kc-orders") || "[]")); } catch { /* ignore */ } }, []);

  const track = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    const res = await fetch("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ number: f.get("number"), phone: f.get("phone") }) });
    const d = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(d.error || "Order not found");
    router.push(`/order/${d.number}?t=${d.token}`);
  };

  return (
    <div className="pt-[84px]">
      <div className="container-lux grid gap-12 py-14 md:py-20 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">My orders</p>
          <h1 className="mt-4 font-display text-5xl md:text-6xl">Track your order</h1>
          <p className="mt-5 max-w-md text-stone">Enter your order number and the phone number you used at checkout.</p>
          <form onSubmit={track} className="mt-10 flex max-w-md flex-col gap-4">
            <label><span className="label">Order number</span><input name="number" required placeholder="KC2612031234" className="field uppercase" /></label>
            <label><span className="label">Phone</span><input name="phone" required inputMode="tel" className="field" /></label>
            {error && <p className="text-sm text-[#b3362f]">{error}</p>}
            <Button type="submit" disabled={busy}>{busy ? "Searching..." : "Track order"}</Button>
          </form>
        </div>
        <div className="rounded-[28px] bg-white p-8 shadow-soft">
          <h2 className="font-display text-2xl">Orders on this device</h2>
          {mine.length === 0 ? <p className="mt-5 text-sm text-stone">Orders you place on this device will appear here.</p> : (
            <ul className="mt-5 divide-y divide-line">
              {mine.map(o => (
                <li key={o.number}>
                  <Link href={`/order/${o.number}?t=${o.token}`} className="flex items-center gap-4 py-4 transition hover:translate-x-1">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-beige text-gold-dark"><Package size={18} /></span>
                    <span className="flex-1"><span className="block font-medium">{o.number}</span><span className="text-xs text-stone">{new Date(o.at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span></span>
                    <span className="text-gold-dark">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
