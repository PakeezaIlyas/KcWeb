export const CURRENCY = "Rs.";

export function money(n: number, currency = CURRENCY): string {
  return `${currency} ${Math.round(n).toLocaleString("en-US")}`;
}

export function effectivePrice(p: { price: number; salePrice: number | null }): number {
  return p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
}

export function discountPercent(p: { price: number; salePrice: number | null }): number {
  const e = effectivePrice(p);
  return e < p.price ? Math.round((1 - e / p.price) * 100) : 0;
}

export const STATUS_LABEL: Record<string, string> = {
  pending: "Pending", confirmed: "Confirmed", processing: "Processing", packed: "Packed",
  shipped: "Shipped", out_for_delivery: "Out for Delivery", delivered: "Delivered",
  cancelled: "Cancelled", refunded: "Refunded",
};

export const PAYMENT_LABEL: Record<string, string> = {
  cod: "Cash on Delivery", stripe: "Card (Stripe)", paypal: "PayPal", bank: "Bank / JazzCash / Easypaisa",
};

export function formatDate(d: Date | string, withTime = false): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function isNew(createdAt: Date | string, days = 30): boolean {
  return Date.now() - new Date(createdAt).getTime() < days * 864e5;
}

export function waLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
