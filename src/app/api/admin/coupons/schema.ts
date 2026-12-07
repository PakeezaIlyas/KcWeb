import { z } from "zod";

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().min(3).max(30).regex(/^[A-Z0-9_-]+$/),
  type: z.enum(["percent", "fixed"]),
  value: z.number().int().min(1).max(10_000_000),
  minOrder: z.number().int().min(0).max(100_000_000),
  expiresAt: z.string().datetime().nullable().transform(v => (v ? new Date(v) : null)),
  usageLimit: z.number().int().min(1).max(1_000_000).nullable(),
  active: z.boolean(),
}).refine(c => c.type !== "percent" || c.value <= 100, { message: "Percentage must be 100 or less", path: ["value"] });
