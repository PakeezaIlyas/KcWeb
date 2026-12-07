import { Sparkles } from "lucide-react";

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div id="below-hero" className="overflow-hidden border-y border-gold/20 bg-ink py-5 text-white">
      <div className="flex w-max animate-marquee gap-14 whitespace-nowrap">
        {[...row, ...row].map((t, i) => (
          <span key={i} className="flex items-center gap-14 text-[12px] uppercase tracking-[0.32em] text-white/80">
            {t}<Sparkles size={14} className="text-gold" />
          </span>
        ))}
      </div>
    </div>
  );
}
