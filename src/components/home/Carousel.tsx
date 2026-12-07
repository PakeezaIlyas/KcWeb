"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef } from "react";
import type { CardProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/store/ProductCard";

export function ProductCarousel({ products }: { products: CardProduct[] }) {
  const track = useRef<HTMLDivElement>(null);
  const go = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div className="absolute -top-20 right-0 hidden gap-2 md:flex">
        {[-1, 1].map(d => (
          <button key={d} onClick={() => go(d)} aria-label={d < 0 ? "Previous" : "Next"}
            className="grid h-12 w-12 place-items-center rounded-full border border-ink/15 bg-white transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white">
            {d < 0 ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
          </button>
        ))}
      </div>
      <div ref={track} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-5 pb-6 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        {products.map(p => (
          <div key={p.id} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[calc(25%-18px)]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
