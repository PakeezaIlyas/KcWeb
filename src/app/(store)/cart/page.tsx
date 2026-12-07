"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { money } from "@/lib/format";
import { Img } from "@/components/ui/Img";
import { ButtonLink } from "@/components/ui/Button";
import { useStore } from "@/components/store/StoreProvider";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";

export default function CartPage() {
  const { cart, setQty, removeLine, cartTotal, info, ready } = useStore();
  const shipping = info.freeOver > 0 && cartTotal >= info.freeOver ? 0 : info.flatRate;
  return (
    <div className="pt-[84px]">
      <div className="container-lux py-14 md:py-20">
        <p className="eyebrow">Shopping bag</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl">Your bag</h1>
        {!ready ? <div className="skeleton mt-12 h-80 w-full" /> : cart.length === 0 ? (
          <div className="mt-12 flex flex-col items-center gap-5 rounded-[28px] border border-dashed border-line py-24 text-center">
            <p className="font-display text-3xl">Your bag is empty</p>
            <ButtonLink href="/shop">Discover the collection</ButtonLink>
          </div>
        ) : (
          <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_400px]">
            <ul className="border-t border-line">
              <AnimatePresence initial={false}>
                {cart.map(l => (
                  <motion.li key={l.key} layout exit={{ opacity: 0, x: -40 }} className="grid grid-cols-[110px_1fr] gap-6 border-b border-line py-7 sm:grid-cols-[140px_1fr]">
                    <Link href={`/product/${l.slug}`} className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-beige"><Img src={l.image} alt={l.name} fill sizes="140px" className="object-cover" /></Link>
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between gap-4">
                        <Link href={`/product/${l.slug}`} className="font-display text-xl sm:text-2xl">{l.name}</Link>
                        <button onClick={() => removeLine(l.key)} className="text-stone hover:text-ink" aria-label={`Remove ${l.name}`}><X size={18} /></button>
                      </div>
                      {(l.size || l.color) && <p className="text-sm text-stone">{[l.size && `Size ${l.size}`, l.color].filter(Boolean).join(" · ")}</p>}
                      <p className="text-sm text-stone">{money(l.unitPrice)} each</p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-line bg-white">
                          <button className="grid h-10 w-10 place-items-center" onClick={() => setQty(l.key, l.quantity - 1)} aria-label="Decrease"><Minus size={14} /></button>
                          <span className="w-6 text-center">{l.quantity}</span>
                          <button className="grid h-10 w-10 place-items-center disabled:opacity-30" disabled={l.quantity >= l.maxStock} onClick={() => setQty(l.key, l.quantity + 1)} aria-label="Increase"><Plus size={14} /></button>
                        </div>
                        <span className="text-lg font-medium">{money(l.unitPrice * l.quantity)}</span>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <aside className="h-fit rounded-[28px] bg-white p-8 shadow-soft lg:sticky lg:top-28">
              <h2 className="font-display text-2xl">Summary</h2>
              <dl className="mt-6 flex flex-col gap-3 text-sm">
                <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{money(cartTotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-stone">Estimated shipping</dt><dd>{shipping ? money(shipping) : "Free"}</dd></div>
                <div className="flex justify-between border-t border-line pt-4 text-base"><dt>Estimated total</dt><dd className="font-display text-2xl">{money(cartTotal + shipping)}</dd></div>
              </dl>
              <p className="mt-3 text-xs text-stone">Discount codes and delivery area charges are applied at checkout.</p>
              <ButtonLink href="/checkout" variant="gold" className="mt-7 w-full">Proceed to checkout</ButtonLink>
              <Link href="/shop" className="link-underline mx-auto mt-5 block w-fit text-xs uppercase tracking-[0.2em] text-stone">Continue shopping</Link>
            </aside>
          </div>
        )}
      </div>
      <RecentlyViewed />
    </div>
  );
}
