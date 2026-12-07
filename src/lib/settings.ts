import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

export type DeliveryArea = { name: string; fee: number };
export type StoreSettings = {
  store: {
    name: string; tagline: string; phone: string; whatsapp: string; email: string; address: string;
    instagram: string; facebook: string; tiktok: string; currency: string; announcement: string;
  };
  shipping: { flatRate: number; freeOver: number; areas: DeliveryArea[]; restrictToAreas: boolean; deliveryTime: string };
  payments: { cod: boolean; stripe: boolean; paypal: boolean; bank: boolean; bankDetails: string };
  flashSale: { enabled: boolean; title: string; endsAt: string };
  policies: { shipping: string; returns: string; sizeGuide: string };
  story: { title: string; body: string };
};

export const DEFAULT_SETTINGS: StoreSettings = {
  store: {
    name: "Karan Collection", tagline: "Luxury watches, signature perfumes & volleyball shirts",
    phone: "0326-9800032", whatsapp: "923269800032", email: "", address: "",
    instagram: "", facebook: "", tiktok: "", currency: "Rs.",
    announcement: "Gift-ready packaging on every order · Order on WhatsApp or online",
  },
  shipping: { flatRate: 250, freeOver: 10000, areas: [], restrictToAreas: false, deliveryTime: "3-5 working days" },
  payments: { cod: true, stripe: false, paypal: false, bank: false, bankDetails: "" },
  flashSale: { enabled: true, title: "Flash Sale", endsAt: "" },
  policies: {
    shipping: "Orders are confirmed by phone or WhatsApp before dispatch. Delivery usually takes 3-5 working days. Shipping is free on orders above the free-shipping amount shown at checkout.",
    returns: "If your piece arrives damaged or is not what you ordered, contact us within 3 days of delivery with photos and we will arrange an exchange.",
    sizeGuide: "Watches: adjustable bracelets and straps; we can resize links on request.\nVolleyball shirts: S (36-38), M (38-40), L (40-42), XL (42-44), XXL (44-46) chest in inches.",
  },
  story: {
    title: "The House of Karan",
    body: "Karan Collection brings together statement timepieces, signature fragrances and team jerseys, each chosen for its detail and finish. Every order is handled personally, from your first message to a gift-ready box in your hands.",
  },
};

function merge<T>(base: T, over: unknown): T {
  if (!over || typeof over !== "object" || Array.isArray(base)) return (over ?? base) as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
    const b = (base as Record<string, unknown>)[k];
    out[k] = b && typeof b === "object" && !Array.isArray(b) ? merge(b, v) : v;
  }
  return out as T;
}

export async function getSettings(): Promise<StoreSettings> {
  const db = await getDb();
  const row = await db.query.settings.findFirst({ where: eq(schema.settings.key, "store") });
  return merge(DEFAULT_SETTINGS, row?.value);
}

export async function saveSettings(value: StoreSettings) {
  const db = await getDb();
  await db.insert(schema.settings).values({ key: "store", value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
}

export function paymentAvailability(s: StoreSettings) {
  return {
    cod: s.payments.cod,
    bank: s.payments.bank && !!s.payments.bankDetails.trim(),
    stripe: s.payments.stripe && !!process.env.STRIPE_SECRET_KEY,
    paypal: s.payments.paypal && !!process.env.PAYPAL_CLIENT_ID && !!process.env.PAYPAL_CLIENT_SECRET,
  };
}

export function shippingFor(s: StoreSettings, subtotal: number, city: string): { fee: number; allowed: boolean } {
  const area = s.shipping.areas.find(a => a.name.trim().toLowerCase() === city.trim().toLowerCase());
  if (s.shipping.restrictToAreas && s.shipping.areas.length && !area) return { fee: 0, allowed: false };
  if (s.shipping.freeOver > 0 && subtotal >= s.shipping.freeOver) return { fee: 0, allowed: true };
  return { fee: area ? area.fee : s.shipping.flatRate, allowed: true };
}
