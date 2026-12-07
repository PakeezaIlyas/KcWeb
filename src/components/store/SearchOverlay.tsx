"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CardProduct } from "@/lib/catalog";
import { Img } from "@/components/ui/Img";
import { Price } from "@/components/ui/Price";
import { useStore } from "./StoreProvider";

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<CardProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    setTimeout(() => input.current?.focus(), 150);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (q.trim().length < 2) { setResults([]); return; }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/products?q=${encodeURIComponent(q)}&limit=6`, { signal: ctrl.signal })
        .then(r => r.json()).then(d => setResults(d.products || [])).catch(() => {}).finally(() => setLoading(false));
    }, 220);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div className="fixed inset-0 z-[75] bg-ink/40 backdrop-blur-md" onClick={() => setSearchOpen(false)}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div onClick={e => e.stopPropagation()} className="bg-ivory shadow-lift"
            initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <div className="container-lux py-8">
              <form onSubmit={submit} className="flex items-center gap-4 border-b border-ink/20 pb-4">
                <Search size={24} strokeWidth={1.3} className="text-stone" />
                <input ref={input} value={q} onChange={e => setQ(e.target.value)} placeholder="Search watches, perfumes..."
                  className="flex-1 bg-transparent font-display text-2xl outline-none placeholder:text-stone/60 md:text-4xl" aria-label="Search products" />
                <button type="button" onClick={() => setSearchOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5" aria-label="Close search"><X size={22} /></button>
              </form>
              <div className="min-h-24 py-6">
                {loading && <div className="grid grid-cols-2 gap-5 md:grid-cols-6">{Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton aspect-[4/5]" />)}</div>}
                {!loading && results.length > 0 && (
                  <div className="grid grid-cols-2 gap-5 md:grid-cols-6">
                    {results.map((p, i) => (
                      <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                        <Link href={`/product/${p.slug}`} onClick={() => setSearchOpen(false)} className="group block">
                          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-beige">
                            <Img src={p.images[0]} alt={p.name} fill sizes="200px" className="object-cover transition duration-700 group-hover:scale-105" />
                          </div>
                          <p className="mt-2 line-clamp-1 text-sm">{p.name}</p>
                          <Price price={p.price} salePrice={p.salePrice} className="text-sm" />
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                )}
                {!loading && q.trim().length >= 2 && results.length === 0 && <p className="text-stone">No pieces match “{q}”.</p>}
                {q.trim().length < 2 && (
                  <div className="flex flex-wrap items-center gap-2 text-sm text-stone">
                    Popular:
                    {["Gold", "Rose gold", "Skeleton", "Perfume", "Digital"].map(t => (
                      <button key={t} onClick={() => setQ(t)} className="rounded-full border border-line px-4 py-1.5 transition hover:border-ink hover:text-ink">{t}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
