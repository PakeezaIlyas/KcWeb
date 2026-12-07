"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Heart, X } from "lucide-react";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { Img } from "@/components/ui/Img";
import { Price } from "@/components/ui/Price";
import { Stars } from "@/components/ui/Stars";
import { Button } from "@/components/ui/Button";
import { ColorPicker, SizePicker, StockStatus } from "./Options";
import { useStore } from "./StoreProvider";

export function QuickView() {
  const { quickView: p, setQuickView, addToCart, toggleWish, wishlist, setCartOpen } = useStore();
  const [img, setImg] = useState(0);
  const [size, setSize] = useState<string>();
  const [color, setColor] = useState<string>();
  const [error, setError] = useState("");

  useEffect(() => {
    setImg(0); setSize(undefined); setColor(p?.colors.length === 1 ? p.colors[0].name : undefined); setError("");
    if (!p) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setQuickView(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [p, setQuickView]);

  const add = () => {
    if (!p) return;
    if (p.sizes.length && !size) return setError("Please choose a size");
    if (p.colors.length && !color) return setError("Please choose a colour");
    if (addToCart(p, { size, color })) { setQuickView(null); setCartOpen(true); }
  };

  return (
    <AnimatePresence>
      {p && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-ink/50 p-4 backdrop-blur-md" onClick={() => setQuickView(null)}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div role="dialog" aria-modal="true" aria-label={p.name} onClick={e => e.stopPropagation()}
            className="relative grid max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-[28px] bg-ivory shadow-lift md:grid-cols-2"
            initial={{ y: 40, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <button onClick={() => setQuickView(null)} className="glass absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full" aria-label="Close"><X size={20} /></button>
            <div className="relative bg-beige max-md:aspect-square md:min-h-[560px]">
              <AnimatePresence mode="wait">
                <motion.div key={img} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <Img src={p.images[img]} alt={p.name} fill sizes="(min-width:768px) 512px, 100vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
              {p.images.length > 1 && (
                <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
                  {p.images.map((_, i) => (
                    <button key={i} onClick={() => setImg(i)} aria-label={`Image ${i + 1}`}
                      className={clsx("h-1.5 rounded-full transition-all", i === img ? "w-8 bg-white" : "w-3 bg-white/60")} />
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-5 overflow-y-auto p-8 md:p-10">
              <span className="eyebrow">{p.category}</span>
              <h2 className="font-display text-3xl leading-tight md:text-4xl">{p.name}</h2>
              {p.reviewCount > 0 && <span className="flex items-center gap-2 text-sm text-stone"><Stars value={p.rating} />{p.reviewCount} review{p.reviewCount > 1 ? "s" : ""}</span>}
              <Price price={p.price} salePrice={p.salePrice} big />
              <StockStatus stock={p.stock} />
              <p className="line-clamp-4 text-sm leading-relaxed text-stone">{p.description}</p>
              {p.sizes.length > 0 && <div><span className="label">Size</span><SizePicker sizes={p.sizes} value={size} onChange={s => { setSize(s); setError(""); }} /></div>}
              {p.colors.length > 0 && <div><span className="label">Colour{color && <span className="normal-case tracking-normal text-ink">: {color}</span>}</span><ColorPicker colors={p.colors} value={color} onChange={c => { setColor(c); setError(""); }} /></div>}
              {error && <p className="text-sm text-[#b3362f]">{error}</p>}
              <div className="mt-auto grid grid-cols-[1fr_auto] gap-3 pt-2">
                <Button variant="dark" onClick={add} disabled={p.stock <= 0}>{p.stock <= 0 ? "Sold out" : "Add to bag"}</Button>
                <button onClick={() => toggleWish(p.id, p.name)} aria-label="Wishlist"
                  className="grid h-[52px] w-[52px] place-items-center rounded-full border border-line bg-white transition hover:border-ink">
                  <Heart size={19} strokeWidth={1.5} className={clsx(wishlist.includes(p.id) && "fill-[#b3362f] text-[#b3362f]")} />
                </button>
              </div>
              <Link href={`/product/${p.slug}`} onClick={() => setQuickView(null)} className="link-underline w-fit text-xs uppercase tracking-[0.2em] text-stone hover:text-ink">View full details</Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
