"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Banknote, CreditCard, Landmark, Lock, Tag, Wallet } from "lucide-react";
import clsx from "clsx";
import { money, PAYMENT_LABEL } from "@/lib/format";
import { Img } from "@/components/ui/Img";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useStore } from "@/components/store/StoreProvider";

type Quote = { subtotal: number; discount: number; shipping: number; total: number; problems: string[]; couponError: string | null; couponCode?: string };
type Props = { methods: Record<"cod" | "stripe" | "paypal" | "bank", boolean>; bankDetails: string; areas: string[]; restrict: boolean };

const ICONS = { cod: Banknote, stripe: CreditCard, paypal: Wallet, bank: Landmark };

export function CheckoutForm({ methods, bankDetails, areas, restrict }: Props) {
  const router = useRouter();
  const { cart, clearCart, ready } = useStore();
  const available = (Object.keys(methods) as (keyof typeof methods)[]).filter(m => methods[m]);
  const [method, setMethod] = useState(available[0]);
  const [city, setCity] = useState("");
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lines = useMemo(() => cart.map(l => ({ productId: l.productId, quantity: l.quantity, size: l.size, color: l.color })), [cart]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("kc-checkout") || "{}");
      if (saved.city) setCity(saved.city);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (!lines.length) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch("/api/checkout/quote", { method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: lines, couponCode: applied, city }) })
        .then(r => r.json()).then(setQuote).catch(() => {});
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [lines, applied, city]);

  if (!ready) return <div className="skeleton h-96 w-full" />;
  if (!cart.length) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-[28px] border border-dashed border-line py-24 text-center">
        <p className="font-display text-3xl">Your bag is empty</p>
        <ButtonLink href="/shop">Discover the collection</ButtonLink>
      </div>
    );
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setError("");
    localStorage.setItem("kc-checkout", JSON.stringify({ name: f.name, phone: f.phone, email: f.email, address: f.address, city: f.city }));
    const res = await fetch("/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, items: lines, couponCode: applied || undefined, paymentMethod: method }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { setBusy(false); setError(d.error || "We could not place your order. Please try again."); return; }
    const mine = JSON.parse(localStorage.getItem("kc-orders") || "[]");
    localStorage.setItem("kc-orders", JSON.stringify([{ number: d.number, token: d.token, at: Date.now() }, ...mine].slice(0, 20)));
    clearCart();
    if (d.redirect.startsWith("http")) window.location.href = d.redirect; else router.push(d.redirect);
  };

  const saved = typeof window !== "undefined" ? (() => { try { return JSON.parse(localStorage.getItem("kc-checkout") || "{}"); } catch { return {}; } })() : {};

  return (
    <form onSubmit={submit} className="grid gap-12 lg:grid-cols-[1fr_440px]">
      <div className="flex flex-col gap-10">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-5 font-display text-2xl">Contact & delivery</legend>
          <label className="sm:col-span-2"><span className="label">Full name</span><input name="name" required maxLength={80} defaultValue={saved.name} autoComplete="name" className="field" /></label>
          <label><span className="label">Phone (WhatsApp)</span><input name="phone" required inputMode="tel" pattern="[0-9+\-\s]{10,16}" defaultValue={saved.phone} autoComplete="tel" placeholder="03XX-XXXXXXX" className="field" /></label>
          <label><span className="label">Email (optional)</span><input name="email" type="email" maxLength={120} defaultValue={saved.email} autoComplete="email" className="field" /></label>
          <label className="sm:col-span-2"><span className="label">Address</span><input name="address" required maxLength={240} defaultValue={saved.address} autoComplete="street-address" className="field" /></label>
          <label>
            <span className="label">City</span>
            {restrict && areas.length ? (
              <select name="city" required value={city} onChange={e => setCity(e.target.value)} className="field">
                <option value="">Select your city</option>
                {areas.map(a => <option key={a}>{a}</option>)}
              </select>
            ) : (
              <>
                <input name="city" required maxLength={60} list="kc-areas" value={city} onChange={e => setCity(e.target.value)} autoComplete="address-level2" className="field" />
                <datalist id="kc-areas">{areas.map(a => <option key={a} value={a} />)}</datalist>
              </>
            )}
          </label>
          <label><span className="label">Order notes (optional)</span><input name="notes" maxLength={300} className="field" placeholder="Gift message, landmark..." /></label>
        </fieldset>

        <fieldset>
          <legend className="mb-5 font-display text-2xl">Payment</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {available.map(m => {
              const Icon = ICONS[m];
              return (
                <label key={m} className={clsx("relative flex cursor-pointer items-center gap-4 rounded-2xl border bg-white p-5 transition",
                  method === m ? "border-gold shadow-[0_0_0_4px_rgba(212,175,55,0.15)]" : "border-line hover:border-ink/30")}>
                  <input type="radio" name="pm" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />
                  <span className={clsx("grid h-11 w-11 place-items-center rounded-full transition", method === m ? "bg-gold text-ink" : "bg-beige text-gold-dark")}><Icon size={19} strokeWidth={1.5} /></span>
                  <span className="text-sm font-medium">{PAYMENT_LABEL[m]}</span>
                  {method === m && <motion.span layoutId="pm-dot" className="absolute right-5 h-2.5 w-2.5 rounded-full bg-gold" />}
                </label>
              );
            })}
          </div>
          {method === "bank" && bankDetails && (
            <div className="mt-4 rounded-2xl bg-beige p-5 text-sm leading-relaxed"><p className="font-medium">Transfer details</p><p className="mt-2 whitespace-pre-line text-stone">{bankDetails}</p><p className="mt-2 text-stone">Send the payment screenshot on WhatsApp with your order number. We confirm and dispatch after receiving it.</p></div>
          )}
          {(method === "stripe" || method === "paypal") && <p className="mt-4 text-sm text-stone">You will be taken to {method === "stripe" ? "Stripe" : "PayPal"} to pay securely after placing the order.</p>}
          {method === "cod" && <p className="mt-4 text-sm text-stone">Pay in cash when your order arrives. We will confirm your order by phone or WhatsApp first.</p>}
        </fieldset>
      </div>

      <aside className="h-fit rounded-[28px] bg-white p-7 shadow-soft lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">Your order</h2>
        <ul className="mt-6 flex max-h-72 flex-col gap-4 overflow-y-auto pr-1">
          {cart.map(l => (
            <li key={l.key} className="grid grid-cols-[60px_1fr_auto] items-center gap-4">
              <span className="relative aspect-[4/5] overflow-hidden rounded-lg bg-beige">
                <Img src={l.image} alt="" fill sizes="60px" className="object-cover" />
                <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] text-white">{l.quantity}</span>
              </span>
              <span className="text-sm leading-snug">{l.name}{(l.size || l.color) && <span className="block text-xs text-stone">{[l.size, l.color].filter(Boolean).join(" · ")}</span>}</span>
              <span className="text-sm">{money(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Tag size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone" />
            <input value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} placeholder="Discount code" className="field !pl-10 uppercase" aria-label="Discount code" />
          </div>
          <Button type="button" variant="outline" size="sm" className="!h-[46px]" onClick={() => setApplied(coupon.trim())}>Apply</Button>
        </div>
        {applied && quote?.couponError && <p className="mt-2 text-xs text-[#b3362f]">{quote.couponError}</p>}
        {applied && quote && !quote.couponError && quote.discount > 0 && <p className="mt-2 text-xs text-emerald-700">Code {applied} applied</p>}
        <dl className="mt-6 flex flex-col gap-3 border-t border-line pt-6 text-sm">
          <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{quote ? money(quote.subtotal) : "…"}</dd></div>
          {!!quote?.discount && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>-{money(quote.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-stone">Shipping</dt><dd>{quote ? (quote.shipping ? money(quote.shipping) : "Free") : "…"}</dd></div>
          <div className="flex items-baseline justify-between border-t border-line pt-4"><dt className="text-base">Total</dt><dd className="font-display text-3xl">{quote ? money(quote.total) : "…"}</dd></div>
        </dl>
        {quote?.problems?.length ? <p className="mt-4 rounded-xl bg-[#b3362f]/10 p-3 text-sm text-[#b3362f]">{quote.problems[0]}</p> : null}
        {error && <p className="mt-4 rounded-xl bg-[#b3362f]/10 p-3 text-sm text-[#b3362f]">{error}</p>}
        <Button type="submit" variant="gold" className="mt-6 w-full" disabled={busy || !method || !!quote?.problems?.length}>
          <Lock size={15} />{busy ? "Placing order..." : method === "stripe" || method === "paypal" ? "Continue to payment" : "Place order"}
        </Button>
        <p className="mt-4 text-center text-xs text-stone">By placing your order you agree to our <Link href="/help" className="underline">shipping and returns policy</Link>.</p>
      </aside>
    </form>
  );
}
