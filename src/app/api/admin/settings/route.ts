import { z } from "zod";
import { body, ok, requireApi, route } from "@/lib/api";
import { saveSettings } from "@/lib/settings";

const str = (max: number) => z.string().trim().max(max);
const settingsSchema = z.object({
  store: z.object({
    name: str(80).min(1), tagline: str(160), phone: str(30), whatsapp: z.string().regex(/^\d{8,15}$/, "WhatsApp number: digits only, with country code (e.g. 923001234567)"),
    email: z.union([z.literal(""), z.string().email()]), address: str(300), instagram: str(80), facebook: str(200), tiktok: str(80),
    currency: str(10).min(1), announcement: str(200),
  }),
  shipping: z.object({
    flatRate: z.number().int().min(0).max(1_000_000), freeOver: z.number().int().min(0).max(100_000_000),
    areas: z.array(z.object({ name: str(80).min(1), fee: z.number().int().min(0).max(1_000_000) })).max(300),
    restrictToAreas: z.boolean(), deliveryTime: str(80),
  }),
  payments: z.object({ cod: z.boolean(), stripe: z.boolean(), paypal: z.boolean(), bank: z.boolean(), bankDetails: str(1000) }),
  flashSale: z.object({ enabled: z.boolean(), title: str(80), endsAt: z.union([z.literal(""), z.string().datetime()]) }),
  policies: z.object({ shipping: str(4000), returns: str(4000), sizeGuide: str(4000) }),
  story: z.object({ title: str(120), body: str(3000) }),
}).refine(s => s.payments.cod || s.payments.stripe || s.payments.paypal || s.payments.bank, { message: "Keep at least one payment method turned on", path: ["payments"] });

export const PUT = route(async (req: Request) => {
  await requireApi(req, "settings.edit");
  const data = await body(req, settingsSchema);
  data.store.instagram = data.store.instagram.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
  data.store.tiktok = data.store.tiktok.replace(/^@/, "");
  await saveSettings(data);
  return ok();
});
