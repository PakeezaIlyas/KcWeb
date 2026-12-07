"use client";

import { useEffect, useState } from "react";
import type { CardProduct } from "@/lib/catalog";
import { ProductGrid, SkeletonGrid } from "@/components/store/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { useStore } from "@/components/store/StoreProvider";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const [items, setItems] = useState<CardProduct[] | null>(null);
  const key = wishlist.join(",");
  useEffect(() => {
    if (!key) { setItems([]); return; }
    fetch(`/api/products?ids=${key}`).then(r => r.json()).then(d => setItems(d.products || [])).catch(() => setItems([]));
  }, [key]);
  const shown = items?.filter(p => wishlist.includes(p.id)) ?? null;
  return (
    <div className="pt-[84px]">
      <div className="container-lux py-14 md:py-20">
        <p className="eyebrow">Saved pieces</p>
        <h1 className="mb-12 mt-4 font-display text-5xl md:text-6xl">Wishlist</h1>
        {shown === null ? <SkeletonGrid count={4} /> : shown.length ? <ProductGrid products={shown} /> : (
          <div className="flex flex-col items-center gap-5 rounded-[28px] border border-dashed border-line py-24 text-center">
            <p className="font-display text-3xl">Nothing saved yet</p>
            <p className="text-stone">Tap the heart on any piece to keep it here.</p>
            <ButtonLink href="/shop">Explore the collection</ButtonLink>
          </div>
        )}
      </div>
    </div>
  );
}
