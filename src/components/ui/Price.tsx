import clsx from "clsx";
import { effectivePrice, money } from "@/lib/format";

export function Price({ price, salePrice, className, big }: { price: number; salePrice: number | null; className?: string; big?: boolean }) {
  const now = effectivePrice({ price, salePrice });
  const onSale = now < price;
  return (
    <span className={clsx("inline-flex items-baseline gap-2.5", className)}>
      <span className={clsx(big ? "text-2xl" : "text-[15px]", "font-medium", onSale ? "text-[#b3362f]" : "text-ink")}>{money(now)}</span>
      {onSale && <span className={clsx(big ? "text-base" : "text-xs", "text-stone line-through")}>{money(price)}</span>}
    </span>
  );
}
