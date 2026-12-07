"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

export function ShopControls({ total }: { total: number }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const set = (key: string, value: string | null) => {
    const p = new URLSearchParams(params.toString());
    if (value) p.set(key, value); else p.delete(key);
    router.push(`${path}?${p.toString()}`, { scroll: false });
  };
  const toggle = (key: string) => set(key, params.get(key) ? null : "1");
  const chip = (on: boolean) => clsx("h-10 rounded-full border px-5 text-[12px] uppercase tracking-[0.16em] transition",
    on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink");

  const applyPrice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = new URLSearchParams(params.toString());
    for (const k of ["min", "max"]) { const v = String(f.get(k) || ""); if (v) p.set(k, v); else p.delete(k); }
    router.push(`${path}?${p.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-stone">{total} piece{total === 1 ? "" : "s"}</p>
        <div className="flex items-center gap-3">
          <button onClick={() => setOpen(o => !o)} className={chip(open)} aria-expanded={open}>
            <span className="flex items-center gap-2"><SlidersHorizontal size={14} /> Filters</span>
          </button>
          <select value={params.get("sort") || "newest"} onChange={e => set("sort", e.target.value === "newest" ? null : e.target.value)}
            className="h-10 rounded-full border border-line bg-white px-5 text-[12px] uppercase tracking-[0.12em] outline-none focus:border-gold" aria-label="Sort by">
            <option value="newest">Newest</option>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>
      <div className={clsx("grid transition-all duration-500 ease-[var(--ease-lux)]", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 rounded-[22px] border border-line bg-white p-5">
            <button className={chip(!!params.get("sale"))} onClick={() => toggle("sale")}>On sale</button>
            <button className={chip(!!params.get("limited"))} onClick={() => toggle("limited")}>Limited edition</button>
            <button className={chip(!!params.get("stock"))} onClick={() => toggle("stock")}>In stock</button>
            <form onSubmit={applyPrice} className="flex items-center gap-2">
              <input name="min" type="number" min={0} defaultValue={params.get("min") || ""} placeholder="Min Rs." className="field !h-10 !w-28 !rounded-full !py-0" />
              <span className="text-stone">–</span>
              <input name="max" type="number" min={0} defaultValue={params.get("max") || ""} placeholder="Max Rs." className="field !h-10 !w-28 !rounded-full !py-0" />
              <button className={chip(false)}>Apply</button>
            </form>
            <button className="ml-auto text-xs uppercase tracking-[0.18em] text-stone hover:text-ink" onClick={() => router.push(path)}>Clear all</button>
          </div>
        </div>
      </div>
    </div>
  );
}
