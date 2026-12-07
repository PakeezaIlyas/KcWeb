"use client";

import { useEffect, useState } from "react";
import type { CardProduct } from "@/lib/catalog";
import { ProductCarousel } from "@/components/home/Carousel";
import { useStore } from "@/components/store/StoreProvider";

export function RecentlyViewed({ excludeId, title = "Recently viewed" }: { excludeId?: number; title?: string }) {
  const { recent } = useStore();
  const [items, setItems] = useState<CardProduct[]>([]);
  const ids = recent.filter(id => id !== excludeId).slice(0, 10);
  const key = ids.join(",");
  useEffect(() => {
    if (!key) { setItems([]); return; }
    fetch(`/api/products?ids=${key}`).then(r => r.json()).then(d => setItems(d.products || [])).catch(() => {});
  }, [key]);
  if (!items.length) return null;
  return (
    <section className="container-lux overflow-hidden py-20">
      <div className="mb-20 md:mb-12"><p className="eyebrow">For you</p><h2 className="section-title mt-4">{title}</h2></div>
      <ProductCarousel products={items} />
    </section>
  );
}
