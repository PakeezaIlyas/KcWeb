"use client";

import clsx from "clsx";

export function SizePicker({ sizes, value, onChange }: { sizes: string[]; value?: string; onChange: (s: string) => void }) {
  if (!sizes.length) return null;
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
      {sizes.map(s => (
        <button key={s} role="radio" aria-checked={value === s} onClick={() => onChange(s)}
          className={clsx("h-11 min-w-12 rounded-full border px-4 text-sm transition-all duration-300",
            value === s ? "border-ink bg-ink text-white shadow-soft" : "border-line bg-white hover:border-ink")}>
          {s}
        </button>
      ))}
    </div>
  );
}

export function ColorPicker({ colors, value, onChange }: { colors: { name: string; hex: string }[]; value?: string; onChange: (c: string) => void }) {
  if (!colors.length) return null;
  return (
    <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Colour">
      {colors.map(c => (
        <button key={c.name} role="radio" aria-checked={value === c.name} onClick={() => onChange(c.name)} title={c.name}
          className={clsx("grid h-10 w-10 place-items-center rounded-full border-2 transition-all duration-300",
            value === c.name ? "scale-110 border-gold" : "border-transparent hover:scale-105")}>
          <span className="h-7 w-7 rounded-full border border-black/10 shadow-inner" style={{ background: c.hex }} />
          <span className="sr-only">{c.name}</span>
        </button>
      ))}
    </div>
  );
}

export function StockStatus({ stock, low = 3 }: { stock: number; low?: number }) {
  const state = stock <= 0 ? "out" : stock <= low ? "low" : "in";
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className={clsx("relative flex h-2.5 w-2.5")}>
        {state !== "out" && <span className={clsx("absolute inline-flex h-full w-full animate-ping rounded-full opacity-60", state === "in" ? "bg-emerald-500" : "bg-amber-500")} />}
        <span className={clsx("relative inline-flex h-2.5 w-2.5 rounded-full", state === "in" ? "bg-emerald-500" : state === "low" ? "bg-amber-500" : "bg-stone")} />
      </span>
      {state === "out" ? "Out of stock" : state === "low" ? `Only ${stock} left` : "In stock, ready to ship"}
    </span>
  );
}
