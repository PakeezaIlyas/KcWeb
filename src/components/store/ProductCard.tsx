"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Eye, Heart, ShoppingBag, Check } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";
import type { CardProduct } from "@/lib/catalog";
import { discountPercent } from "@/lib/format";
import { Img } from "@/components/ui/Img";
import { Price } from "@/components/ui/Price";
import { Stars } from "@/components/ui/Stars";
import { useStore } from "./StoreProvider";

export function ProductCard({ product: p, priority, rank }: { product: CardProduct; priority?: boolean; rank?: number }) {
  const { addToCart, toggleWish, wishlist, setQuickView } = useStore();
  const [added, setAdded] = useState(false);
  const wished = wishlist.includes(p.id);
  const off = discountPercent(p);
  const soldOut = p.stock <= 0;
  const needsChoice = p.sizes.length > 0 || p.colors.length > 1;

  const onAdd = () => {
    if (needsChoice) return setQuickView(p);
    if (addToCart(p, { color: p.colors[0]?.name })) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    }
  };

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-beige shadow-soft transition-all duration-700 ease-[var(--ease-lux)] group-hover:-translate-y-1.5 group-hover:shadow-lift">
        <Link href={`/product/${p.slug}`} className="absolute inset-0" aria-label={p.name}>
          <Img src={p.images[0]} alt={p.name} fill priority={priority}
            sizes="(min-width:1280px) 25vw, (min-width:768px) 50vw, 100vw"
            className={clsx("object-cover transition-all duration-[1400ms] ease-[var(--ease-lux)] group-hover:scale-[1.07]",
              p.images[1] && "group-hover:opacity-0")} />
          {p.images[1] && (
            <Img src={p.images[1]} alt="" fill sizes="(min-width:1280px) 25vw, (min-width:768px) 50vw, 100vw"
              className="scale-[1.07] object-cover opacity-0 transition-all duration-[1400ms] ease-[var(--ease-lux)] group-hover:scale-100 group-hover:opacity-100" />
          )}
        </Link>

        <div className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-1.5">
          {rank != null && <span className="rounded-full bg-ink px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-gold">#{rank}</span>}
          {soldOut && <span className="rounded-full bg-ink/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">Sold out</span>}
          {!soldOut && off > 0 && <span className="rounded-full bg-[#b3362f] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">-{off}%</span>}
          {p.isNew && <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink backdrop-blur">New</span>}
          {p.limited && <span className="rounded-full bg-gold px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink">Limited</span>}
        </div>

        <motion.button whileTap={{ scale: 0.8 }} onClick={() => toggleWish(p.id, p.name)}
          aria-pressed={wished} aria-label={wished ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
          className="glass absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-ink shadow-soft transition hover:scale-110">
          <motion.span key={String(wished)} initial={{ scale: 0.4 }} animate={{ scale: [0.4, 1.3, 1] }} transition={{ duration: 0.45 }}>
            <Heart size={17} strokeWidth={1.6} className={clsx(wished && "fill-[#b3362f] text-[#b3362f]")} />
          </motion.span>
        </motion.button>

        <div className="absolute inset-x-4 bottom-4 grid grid-cols-[1fr_auto] gap-2 translate-y-3 opacity-0 transition-all duration-500 ease-[var(--ease-lux)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 max-lg:translate-y-0 max-lg:opacity-100">
          <button onClick={onAdd} disabled={soldOut}
            className="relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-full bg-ink text-[11px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-gold hover:text-ink disabled:bg-ink/50">
            <AnimatePresence mode="wait" initial={false}>
              {added ? (
                <motion.span key="ok" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} className="flex items-center gap-2">
                  <Check size={15} /> Added
                </motion.span>
              ) : (
                <motion.span key="add" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} className="flex items-center gap-2">
                  <ShoppingBag size={15} strokeWidth={1.6} /> {soldOut ? "Sold out" : needsChoice ? "Choose options" : "Add to bag"}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button onClick={() => setQuickView(p)} aria-label={`Quick view ${p.name}`}
            className="glass grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-white">
            <Eye size={17} strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-stone">{p.category}</span>
          {p.reviewCount > 0 && (
            <span className="flex items-center gap-1.5 text-[11px] text-stone"><Stars value={p.rating} size={12} />({p.reviewCount})</span>
          )}
        </div>
        <h3 className="mt-2 line-clamp-2 min-h-[2.6em] font-display text-[19px] leading-[1.3]">
          <Link href={`/product/${p.slug}`} className="link-underline">{p.name}</Link>
        </h3>
        <Price price={p.price} salePrice={p.salePrice} className="mt-auto pt-3" />
      </div>
    </article>
  );
}

export function ProductGrid({ products, ranked }: { products: CardProduct[]; ranked?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-4">
      {products.map((p, i) => (
        <motion.div key={p.id} className="h-full"
          initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -6% 0px" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: (i % 4) * 0.08 }}>
          <ProductCard product={p} priority={i < 4} rank={ranked ? i + 1 : undefined} />
        </motion.div>
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/5] !rounded-[22px]" />
          <div className="skeleton mt-5 h-3 w-1/3" />
          <div className="skeleton mt-3 h-5 w-4/5" />
          <div className="skeleton mt-3 h-4 w-1/4" />
        </div>
      ))}
    </div>
  );
}
