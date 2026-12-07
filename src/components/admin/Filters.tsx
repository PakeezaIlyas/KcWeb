"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { input } from "./ui";

/** Search box bound to ?q= (debounced). */
export function SearchBox({ placeholder = "Search..." }: { placeholder?: string }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get("q") || "") === q) return;
      const p = new URLSearchParams(params.toString());
      if (q) p.set("q", q); else p.delete("q");
      p.delete("page");
      router.replace(`${path}?${p.toString()}`);
    }, 300);
    return () => clearTimeout(t);
  }, [q, params, path, router]);
  return (
    <div className="relative w-full max-w-sm">
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone" />
      <input value={q} onChange={e => setQ(e.target.value)} placeholder={placeholder} className={clsx(input, "pl-10")} aria-label="Search" />
    </div>
  );
}

/** Pill tabs bound to one query parameter. */
export function Tabs({ param, options }: { param: string; options: { value: string; label: string; count?: number }[] }) {
  const params = useSearchParams();
  const path = usePathname();
  const current = params.get(param) || "";
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(o => {
        const p = new URLSearchParams(params.toString());
        if (o.value) p.set(param, o.value); else p.delete(param);
        p.delete("page");
        return (
          <Link key={o.value} href={`${path}?${p.toString()}`} className={clsx("rounded-full px-3.5 py-1.5 text-xs font-medium transition",
            current === o.value ? "bg-ink text-white" : "bg-white text-stone ring-1 ring-black/10 hover:text-ink")}>
            {o.label}{o.count != null && <span className="ml-1.5 opacity-60">{o.count}</span>}
          </Link>
        );
      })}
    </div>
  );
}

export function Pager({ page, pages }: { page: number; pages: number }) {
  const params = useSearchParams();
  const path = usePathname();
  if (pages <= 1) return null;
  const href = (n: number) => { const p = new URLSearchParams(params.toString()); p.set("page", String(n)); return `${path}?${p.toString()}`; };
  return (
    <div className="mt-5 flex items-center justify-end gap-2 text-sm">
      {page > 1 && <Link href={href(page - 1)} className="rounded-lg px-3 py-1.5 ring-1 ring-black/10 hover:bg-white">Previous</Link>}
      <span className="text-stone">Page {page} of {pages}</span>
      {page < pages && <Link href={href(page + 1)} className="rounded-lg px-3 py-1.5 ring-1 ring-black/10 hover:bg-white">Next</Link>}
    </div>
  );
}
