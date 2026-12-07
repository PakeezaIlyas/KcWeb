"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { input } from "./ui";

export function DateRange() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const set = (k: "from" | "to", v: string) => {
    const p = new URLSearchParams(params.toString());
    if (v) p.set(k, v); else p.delete(k);
    p.delete("page");
    router.replace(`${path}?${p.toString()}`);
  };
  return (
    <div className="flex items-center gap-2 text-sm text-stone">
      <input type="date" value={params.get("from") || ""} onChange={e => set("from", e.target.value)} className={`${input} !w-40`} aria-label="From date" />
      <span>to</span>
      <input type="date" value={params.get("to") || ""} onChange={e => set("to", e.target.value)} className={`${input} !w-40`} aria-label="To date" />
    </div>
  );
}
