"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useEffect } from "react";
import { money } from "@/lib/format";
import { Img } from "@/components/ui/Img";
import { ButtonLink } from "@/components/ui/Button";
import { useStore } from "./StoreProvider";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, removeLine, cartTotal, info } = useStore();
  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [cartOpen, setCartOpen]);

  const toFree = info.freeOver > 0 ? Math.max(0, info.freeOver - cartTotal) : 0;
  const progress = info.freeOver > 0 ? Math.min(100, (cartTotal / info.freeOver) * 100) : 100;

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-sm" onClick={() => setCartOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside role="dialog" aria-modal="true" aria-label="Shopping bag"
            className="fixed inset-y-0 right-0 z-[71] flex w-full max-w-[460px] flex-col bg-ivory shadow-lift"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <div className="flex items-center justify-between border-b border-line px-7 py-5">
              <h2 className="font-display text-2xl">Your Bag <span className="text-stone">({cart.reduce((s, l) => s + l.quantity, 0)})</span></h2>
              <button onClick={() => setCartOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5" aria-label="Close bag"><X size={22} strokeWidth={1.5} /></button>
            </div>

            {cart.length > 0 && info.freeOver > 0 && (
              <div className="border-b border-line px-7 py-4">
                <p className="text-xs text-stone">{toFree > 0 ? <>Add <b className="text-ink">{money(toFree)}</b> more for free shipping</> : <span className="text-gold-dark">You have unlocked free shipping</span>}</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-beige-deep">
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-gold-light to-gold-dark" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.8 }} />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-7">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
                  <span className="grid h-20 w-20 animate-float place-items-center rounded-full bg-beige text-gold-dark"><ShoppingBag size={30} strokeWidth={1.3} /></span>
                  <p className="font-display text-2xl">Your bag is empty</p>
                  <p className="max-w-xs text-sm text-stone">Discover statement timepieces and signature fragrances.</p>
                  <ButtonLink href="/shop" onClick={() => setCartOpen(false)}>Start shopping</ButtonLink>
                </div>
              ) : (
                <ul>
                  <AnimatePresence initial={false}>
                    {cart.map(l => (
                      <motion.li key={l.key} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60, height: 0 }}
                        className="grid grid-cols-[88px_1fr] gap-4 border-b border-line py-5">
                        <Link href={`/product/${l.slug}`} onClick={() => setCartOpen(false)} className="relative aspect-[4/5] overflow-hidden rounded-xl bg-beige">
                          <Img src={l.image} alt={l.name} fill sizes="88px" className="object-cover" />
                        </Link>
                        <div className="flex flex-col">
                          <div className="flex justify-between gap-3">
                            <Link href={`/product/${l.slug}`} onClick={() => setCartOpen(false)} className="font-display text-lg leading-snug">{l.name}</Link>
                            <button onClick={() => removeLine(l.key)} className="h-7 shrink-0 text-stone hover:text-ink" aria-label={`Remove ${l.name}`}><X size={16} /></button>
                          </div>
                          {(l.size || l.color) && <p className="mt-1 text-xs text-stone">{[l.size && `Size ${l.size}`, l.color].filter(Boolean).join(" · ")}</p>}
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center rounded-full border border-line">
                              <button className="grid h-8 w-8 place-items-center" onClick={() => setQty(l.key, l.quantity - 1)} aria-label="Decrease"><Minus size={14} /></button>
                              <span className="w-6 text-center text-sm">{l.quantity}</span>
                              <button className="grid h-8 w-8 place-items-center disabled:opacity-30" disabled={l.quantity >= l.maxStock} onClick={() => setQty(l.key, l.quantity + 1)} aria-label="Increase"><Plus size={14} /></button>
                            </div>
                            <span className="text-sm font-medium">{money(l.unitPrice * l.quantity)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-line bg-white px-7 py-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-[0.2em] text-stone">Subtotal</span>
                  <span className="font-display text-2xl">{money(cartTotal)}</span>
                </div>
                <p className="mt-1 text-xs text-stone">Shipping and discount codes are applied at checkout.</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <ButtonLink href="/cart" variant="outline" onClick={() => setCartOpen(false)}>View bag</ButtonLink>
                  <ButtonLink href="/checkout" variant="gold" onClick={() => setCartOpen(false)}>Checkout</ButtonLink>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
