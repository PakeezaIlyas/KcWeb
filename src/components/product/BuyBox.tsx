"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Minus, Plus, Ruler, Share2, ShieldCheck, Truck, Gift } from "lucide-react";
import { useEffect, useState } from "react";
import clsx from "clsx";
import type { CardProduct } from "@/lib/catalog";
import { discountPercent, waLink } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { Stars } from "@/components/ui/Stars";
import { WhatsappIcon } from "@/components/ui/Social";
import { ColorPicker, SizePicker, StockStatus } from "@/components/store/Options";
import { useStore } from "@/components/store/StoreProvider";

type Info = { specs: { label: string; value: string }[]; shipping: string; returns: string; sizeGuide: string; deliveryTime: string; lowThreshold: number };

function Accordion({ title, children, defaultOpen }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="border-b border-line">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} className="flex w-full items-center justify-between py-5 text-left text-[12px] font-medium uppercase tracking-[0.2em]">
        {title}
        <span className="relative h-3 w-3"><span className="absolute top-1/2 h-px w-3 bg-ink" /><span className={clsx("absolute top-1/2 h-px w-3 bg-ink transition-transform duration-300", !open && "rotate-90")} /></span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="pb-6 text-sm leading-relaxed text-stone">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function BuyBox({ product: p, info }: { product: CardProduct; info: Info }) {
  const router = useRouter();
  const { addToCart, toggleWish, wishlist, pushRecent, setCartOpen, info: store } = useStore();
  const [size, setSize] = useState<string>();
  const [color, setColor] = useState<string | undefined>(p.colors.length === 1 ? p.colors[0].name : undefined);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [guide, setGuide] = useState(false);
  useEffect(() => { pushRecent(p.id); }, [p.id, pushRecent]);

  const check = () => {
    if (p.sizes.length && !size) { setError("Please choose a size"); return false; }
    if (p.colors.length && !color) { setError("Please choose a colour"); return false; }
    return true;
  };
  const add = () => { if (check() && addToCart(p, { size, color, quantity: qty })) setCartOpen(true); };
  const buyNow = () => { if (check() && addToCart(p, { size, color, quantity: qty, silent: true })) router.push("/checkout"); };
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: p.name, url }).catch(() => {});
    else { await navigator.clipboard.writeText(url); }
  };
  const off = discountPercent(p);
  const soldOut = p.stock <= 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-center gap-3">
          <span className="eyebrow">{p.category}</span>
          {p.limited && <span className="rounded-full bg-gold px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">Limited</span>}
          {p.isNew && <span className="rounded-full border border-ink/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]">New</span>}
        </div>
        <h1 className="mt-4 font-display text-4xl leading-[1.08] md:text-5xl">{p.name}</h1>
        {p.reviewCount > 0 && (
          <a href="#reviews" className="mt-4 flex items-center gap-2 text-sm text-stone hover:text-ink"><Stars value={p.rating} size={15} />{p.rating.toFixed(1)} · {p.reviewCount} review{p.reviewCount > 1 ? "s" : ""}</a>
        )}
      </div>
      <div className="flex items-center gap-4">
        <Price price={p.price} salePrice={p.salePrice} big />
        {off > 0 && <span className="rounded-full bg-[#b3362f]/10 px-3 py-1 text-xs font-semibold text-[#b3362f]">Save {off}%</span>}
      </div>
      <StockStatus stock={p.stock} low={info.lowThreshold} />

      {p.colors.length > 0 && (
        <div><span className="label">Colour{color && <span className="normal-case tracking-normal text-ink">: {color}</span>}</span>
          <ColorPicker colors={p.colors} value={color} onChange={c => { setColor(c); setError(""); }} /></div>
      )}
      {p.sizes.length > 0 && (
        <div>
          <div className="flex items-center justify-between">
            <span className="label">Size</span>
            <button onClick={() => setGuide(true)} className="mb-1.5 flex items-center gap-1.5 text-xs text-stone underline-offset-4 hover:text-ink hover:underline"><Ruler size={14} />Size guide</button>
          </div>
          <SizePicker sizes={p.sizes} value={size} onChange={s => { setSize(s); setError(""); }} />
        </div>
      )}
      {error && <p className="text-sm text-[#b3362f]">{error}</p>}

      <div className="grid grid-cols-[auto_1fr_auto] gap-3">
        <div className="flex h-[52px] items-center rounded-full border border-line bg-white">
          <button className="grid h-full w-11 place-items-center disabled:opacity-30" onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity"><Minus size={15} /></button>
          <span className="w-6 text-center text-sm tabular-nums">{qty}</span>
          <button className="grid h-full w-11 place-items-center disabled:opacity-30" onClick={() => setQty(q => Math.min(p.stock, q + 1))} disabled={qty >= p.stock} aria-label="Increase quantity"><Plus size={15} /></button>
        </div>
        <Button variant="dark" onClick={add} disabled={soldOut}>{soldOut ? "Sold out" : "Add to bag"}</Button>
        <button onClick={() => toggleWish(p.id, p.name)} aria-label="Wishlist" aria-pressed={wishlist.includes(p.id)}
          className="grid h-[52px] w-[52px] place-items-center rounded-full border border-line bg-white transition hover:border-ink">
          <motion.span key={String(wishlist.includes(p.id))} animate={{ scale: [0.6, 1.25, 1] }} transition={{ duration: 0.4 }}>
            <Heart size={19} strokeWidth={1.5} className={clsx(wishlist.includes(p.id) && "fill-[#b3362f] text-[#b3362f]")} />
          </motion.span>
        </button>
      </div>
      <Button variant="gold" onClick={buyNow} disabled={soldOut} className="w-full">Buy it now</Button>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone">
        <a href={waLink(store.whatsapp, `Assalam o Alaikum! I am interested in "${p.name}". Please share price and availability.`)} target="_blank" rel="noopener" className="flex items-center gap-2 hover:text-ink"><WhatsappIcon size={15} />Ask on WhatsApp</a>
        <button onClick={share} className="flex items-center gap-2 hover:text-ink"><Share2 size={14} />Share</button>
      </div>

      <div className="grid grid-cols-3 gap-3 rounded-[22px] bg-beige/70 p-5 text-center text-[11px] leading-snug text-ink-soft">
        <span className="flex flex-col items-center gap-2"><Truck size={20} strokeWidth={1.4} className="text-gold-dark" />Delivery in {info.deliveryTime}</span>
        <span className="flex flex-col items-center gap-2"><Gift size={20} strokeWidth={1.4} className="text-gold-dark" />Gift-ready packaging</span>
        <span className="flex flex-col items-center gap-2"><ShieldCheck size={20} strokeWidth={1.4} className="text-gold-dark" />Cash on delivery</span>
      </div>

      <div className="border-t border-line">
        <Accordion title="Description" defaultOpen><p className="whitespace-pre-line">{p.description}</p></Accordion>
        {info.specs.length > 0 && (
          <Accordion title="Specifications">
            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2.5">
              {info.specs.map((s, k) => <div key={k} className="contents"><dt className="text-ink">{s.label}</dt><dd>{s.value}</dd></div>)}
            </dl>
          </Accordion>
        )}
        <Accordion title="Size guide"><p className="whitespace-pre-line">{info.sizeGuide}</p></Accordion>
        <Accordion title="Shipping & delivery"><p className="whitespace-pre-line">{info.shipping}</p></Accordion>
        <Accordion title="Returns & exchanges"><p className="whitespace-pre-line">{info.returns}</p></Accordion>
      </div>

      <AnimatePresence>
        {guide && (
          <motion.div className="fixed inset-0 z-[85] grid place-items-center bg-ink/50 p-4 backdrop-blur-md" onClick={() => setGuide(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div onClick={e => e.stopPropagation()} className="w-full max-w-lg rounded-[28px] bg-ivory p-8 shadow-lift" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
              <h3 className="font-display text-3xl">Size guide</h3>
              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-stone">{info.sizeGuide}</p>
              <Button className="mt-8 w-full" onClick={() => setGuide(false)}>Close</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
