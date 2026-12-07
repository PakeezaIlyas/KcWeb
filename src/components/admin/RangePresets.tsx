"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";

const shift = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * 864e5).toISOString().slice(0, 10);

export function RangePresets({ today }: { today: string }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const firstOfMonth = `${today.slice(0, 8)}01`;
  const lastMonthEnd = shift(firstOfMonth, -1);
  const presets = [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: shift(today, -6), to: today },
    { label: "This month", from: firstOfMonth, to: today },
    { label: "Last month", from: `${lastMonthEnd.slice(0, 8)}01`, to: lastMonthEnd },
    { label: "This year", from: `${today.slice(0, 4)}-01-01`, to: today },
  ];
  const curFrom = params.get("from") || firstOfMonth, curTo = params.get("to") || today;
  return (
    <div className="flex flex-wrap gap-1.5">
      {presets.map(p => (
        <button key={p.label} onClick={() => router.replace(`${path}?from=${p.from}&to=${p.to}`)}
          className={clsx("rounded-full px-3.5 py-1.5 text-xs font-medium transition", curFrom === p.from && curTo === p.to ? "bg-ink text-white" : "bg-white ring-1 ring-black/10 hover:ring-black/30")}>
          {p.label}
        </button>
      ))}
    </div>
  );
}
