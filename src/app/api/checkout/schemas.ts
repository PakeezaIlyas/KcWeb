import { z } from "zod";
import { PAYMENT_METHODS } from "@/db/schema";

export const lineSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(99),
  size: z.string().max(40).optional(),
  color: z.string().max(60).optional(),
});

export const quoteSchema = z.object({
  items: z.array(lineSchema).max(50),
  couponCode: z.string().max(40).optional(),
  city: z.string().max(60).optional().default(""),
});

export const orderSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,16}$/, "Enter a valid phone number"),
  email: z.union([z.literal(""), z.string().trim().email().max(120)]).optional().default(""),
  address: z.string().trim().min(5).max(240),
  city: z.string().trim().min(2).max(60),
  notes: z.string().trim().max(300).optional().default(""),
  items: z.array(lineSchema).min(1).max(50),
  couponCode: z.string().trim().max(40).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS),
});
