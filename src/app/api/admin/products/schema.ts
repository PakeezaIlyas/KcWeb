import { z } from "zod";

export const productBase = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(1).max(180).regex(/^[a-z0-9-]+$/, "use lowercase letters, numbers and dashes"),
  description: z.string().max(5000).default(""),
  categoryId: z.number().int().positive().nullable(),
  price: z.number().int().min(0).max(100_000_000),
  salePrice: z.number().int().min(0).max(100_000_000).nullable(),
  sizes: z.array(z.string().trim().min(1).max(40)).max(40),
  colors: z.array(z.object({ name: z.string().trim().min(1).max(60), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).max(30),
  specs: z.array(z.object({ label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(200) })).max(40),
  images: z.array(z.string().max(500).refine(s => s.startsWith("/") || s.startsWith("https://"), "invalid image URL")).max(100),
  stock: z.number().int().min(0).max(1_000_000),
  lowStockThreshold: z.number().int().min(0).max(100_000),
  featured: z.boolean(),
  limited: z.boolean(),
  visible: z.boolean(),
});

export const productSchema = productBase.refine(p => p.salePrice == null || p.salePrice < p.price, { message: "Sale price must be lower than the price", path: ["salePrice"] });
